import {
  createJob,
  runPipeline,
  getJob,
  cancelJob,
} from "../services/orchestrator.service.js";

export async function generatePodcastController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const config = {
      style: req.body.style || "educational",
      voice: req.body.voice || "female",
      length: req.body.length || "medium",
    };

    const jobId = createJob();

    runPipeline(jobId, {
      filePath: req.file.path,
      fileName: req.file.originalname,
      config,
    });

    return res.status(202).json({ jobId });
  } catch (err) {
    console.error("generatePodcastController error:", err);
    return res.status(500).json({ error: err.message || "Server error" });
  }
}

export async function getStatusController(req, res) {
  const job = getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: "Job not found." });
  }

  return res.json({
    id: job.id,
    status: job.status,
    stages: job.stages,
    logs: job.logs,
    plan: job.plan,
    transcript: job.transcript,
    reflectionNotes: job.reflectionNotes,
    audioUrl: job.audioUrl,
    error: job.error,
  });
}

export async function cancelController(req, res) {
  const ok = cancelJob(req.params.jobId);
  if (!ok) {
    return res
      .status(400)
      .json({ error: "Job not found or already finished." });
  }
  return res.json({ cancelled: true });
}
