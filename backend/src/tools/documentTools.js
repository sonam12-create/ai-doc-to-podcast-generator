import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { retrieveRelevantChunks } from "../rag/retriever.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.resolve(__dirname, "../../output");

export async function searchDocument(query, topK = 3) {
  const results = retrieveRelevantChunks(query, topK);
  return {
    query,
    matches: results,
  };
}

export async function saveTranscript(text) {
  await fs.ensureDir(OUTPUT_DIR);
  const filePath = path.join(OUTPUT_DIR, "transcript.txt");
  await fs.writeFile(filePath, text, "utf-8");
  return { saved: true, path: filePath, bytes: Buffer.byteLength(text) };
}

export async function savePodcast(meta) {
  await fs.ensureDir(OUTPUT_DIR);
  const filePath = path.join(OUTPUT_DIR, "podcast.json");
  await fs.writeFile(filePath, JSON.stringify(meta, null, 2), "utf-8");
  return { saved: true, path: filePath };
}
