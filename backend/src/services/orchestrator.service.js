import path from "path";
import { fileURLToPath } from "url";

import { createLogger } from "../utils/logger.js";
import { extractText } from "../rag/extractor.js";
import { ingestDocument } from "../rag/retriever.js";
import { planPodcast } from "../agents/planner.agent.js";
import { executePlan, assembleScript } from "../agents/executor.agent.js";
import { reflectOnScript } from "../agents/reflection.agent.js";
import { generatePodcast } from "../tts/tts.service.js";
import { connectMcp, callTool } from "../mcp/mcpClient.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jobs = new Map();

const STAGE_IDS = [
  "upload",
  "extract",
  "chunk",
  "embed",
  "retriever",
  "planner",
  "executor",
  "reflection",
  "tts",
  "done",
];

function initStages() {
  const stages = {};
  for (const id of STAGE_IDS) stages[id] = "waiting";
  return stages;
}

export function createJob() {
  const jobId = "job_" + Math.random().toString(36).slice(2, 10);
  jobs.set(jobId, {
    id: jobId,
    status: "pending",
    cancelled: false,
    stages: initStages(),
    logs: [],
    plan: null,
    transcript: null,
    reflectionNotes: null,
    audioUrl: null,
    error: null,
  });
  return jobId;
}

export function getJob(jobId) {
  return jobs.get(jobId) || null;
}

export function cancelJob(jobId) {
  const job = getJob(jobId);
  if (!job) return false;
  if (job.status === "completed" || job.status === "error") return false;
  job.cancelled = true;
  return true;
}

class CancelledError extends Error {}

function setStage(job, logger, stageId, state) {
  job.stages[stageId] = state;
  job.logs = logger.getLines();
}

function checkpoint(job) {
  if (job.cancelled) throw new CancelledError("Generation cancelled by user.");
}

export async function runPipeline(jobId, { filePath, fileName, config }) {
  const job = getJob(jobId);
  if (!job) return;

  const logger = createLogger();
  job.status = "running";

  const { style = "educational", voice = "female", length = "medium" } = config;

  try {
    logger.banner("DOC TO PODCAST PIPELINE STARTED");

    await connectMcp();

    logger.phase("PHASE 1 : RAG");

    setStage(job, logger, "upload", "completed");
    logger.log(`Received file : ${fileName}`);

    setStage(job, logger, "extract", "running");
    logger.running("Extracting text from document...");
    const text = await extractText(filePath);
    logger.log(`Extracted ${text.length.toLocaleString()} characters`);
    setStage(job, logger, "extract", "completed");

    checkpoint(job);

    setStage(job, logger, "chunk", "running");
    logger.running("Splitting document into chunks...");
    const { chunkCount } = ingestDocument(text);
    logger.log(`Created ${chunkCount} chunks`);
    setStage(job, logger, "chunk", "completed");

    setStage(job, logger, "embed", "running");
    logger.running("Generating embeddings...");
    logger.log("In-memory vector store ready");
    setStage(job, logger, "embed", "completed");

    setStage(job, logger, "retriever", "running");
    logger.log("Retriever online");
    setStage(job, logger, "retriever", "completed");

    checkpoint(job);

    logger.phase("PHASE 2 : PLAN-AND-EXECUTE (Planner)");

    setStage(job, logger, "planner", "running");
    logger.running("Calling Gemini Planner...");
    const documentSummary = text.slice(0, 2000);
    const plan = await planPodcast({ documentSummary, style, length });
    job.plan = plan;
    logger.log("Planner generated execution plan");
    logger.log(`Total sections : ${plan.length}`);
    logger.plain("");
    logger.plain("Execution Plan");
    logger.plain("");
    for (const item of plan) {
      logger.plain(`${item.step}. ${item.title}`);
    }
    setStage(job, logger, "planner", "completed");

    checkpoint(job);

    logger.phase("PHASE 3 : EXECUTION (Executor)");

    setStage(job, logger, "executor", "running");
    let stepNumber = 0;
    const { sections, contextUsed, sectionsWithContext } = await executePlan({
      plan,
      style,
      onSection: (title) => {
        if (stepNumber > 0) {
          logger.stepDone("Completed");
          logger.divider();
        }
        stepNumber += 1;
        logger.step(`Executing Step ${stepNumber} / ${plan.length}`);
        logger.detail("Tool Used : RAG Retriever");
        logger.detail(`Generating : ${title}...`);
      },
      isCancelled: () => job.cancelled,
    });
    if (stepNumber > 0) {
      logger.stepDone("Completed");
      logger.divider();
    }
    logger.log(
      `Grounded ${sectionsWithContext} / ${plan.length} sections with retrieved context`
    );
    const draftScript = assembleScript(sections);
    setStage(job, logger, "executor", "completed");

    checkpoint(job);

    logger.phase("PHASE 4 : REFLECTION");

    setStage(job, logger, "reflection", "running");
    logger.running("Reviewing generated script");
    logger.running("Checking factual consistency");
    logger.running("Detecting unsupported claims");
    logger.running("Improving clarity");
    const { finalScript, notes } = await reflectOnScript({
      script: draftScript,
      context: contextUsed,
    });
    job.transcript = finalScript;
    job.reflectionNotes = notes;
    logger.log("Reflection completed successfully");
    setStage(job, logger, "reflection", "completed");

    logger.phase("PHASE 5 : MCP");
    logger.running("Connecting to MCP Server");
    logger.running("Calling saveTranscript()");
    await callTool("saveTranscript", { text: finalScript });
    logger.log("Transcript saved");

    checkpoint(job);

    logger.phase("PHASE 6 : TEXT TO SPEECH");

    setStage(job, logger, "tts", "running");
    logger.running("Sending transcript to TTS");
    logger.running("Generating MP3");
    const { fileName: audioFile } = await generatePodcast({
      transcript: finalScript,
      voice,
    });
    job.audioUrl = `/output/${audioFile}`;
    logger.log("Audio generated successfully");
    setStage(job, logger, "tts", "completed");

    await callTool("savePodcast", {
      meta: { fileName: audioFile, sourceFile: fileName, style, voice, length },
    });

    setStage(job, logger, "done", "completed");

    logger.banner("PIPELINE COMPLETED");
    logger.plain("Podcast Ready!");
    logger.plain("Transcript Saved");
    logger.plain("Podcast Saved");
    logger.plain("Ready for Download");
    logger.plain("");
    logger.log(`Total Time : ${logger.elapsedSeconds()} seconds`);
    job.status = "completed";
  } catch (err) {
    if (err instanceof CancelledError || job.cancelled) {
      logger.log("Generation cancelled by user.");
      job.status = "cancelled";
      for (const id of STAGE_IDS) {
        if (job.stages[id] === "running") job.stages[id] = "waiting";
      }
      job.logs = logger.getLines();
      return;
    }

    logger.error(err.message || "Unknown error");
    job.status = "error";
    job.error = err.message || "Unknown error";
    for (const id of STAGE_IDS) {
      if (job.stages[id] === "running") job.stages[id] = "error";
    }
    job.logs = logger.getLines();
  }
}
