import { chunkText } from "./chunker.js";
import { embedText, embedMany } from "./embeddings.js";
import * as vectorStore from "./vectorStore.js";

export function ingestDocument(text, opts = {}) {
  const { chunkSize = 800, overlap = 150 } = opts;

  vectorStore.reset();

  const chunks = chunkText(text, chunkSize, overlap);

  const vectors = embedMany(chunks);

  for (let i = 0; i < chunks.length; i++) {
    vectorStore.add(chunks[i], vectors[i]);
  }

  return { chunkCount: vectorStore.size(), chunks };
}

export function retrieveRelevantChunks(query, topK = 4) {
  if (vectorStore.size() === 0) return [];

  const queryVector = embedText(query);

  return vectorStore.search(queryVector, topK);
}

export function retrieveContextText(query, topK = 4) {
  const results = retrieveRelevantChunks(query, topK);
  return results.map((r) => r.text).join("\n\n---\n\n");
}
