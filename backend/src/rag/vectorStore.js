import { cosineSimilarity } from "../utils/math.js";

let store = [];

export function reset() {
  store = [];
}

export function add(text, vector) {
  store.push({ text, vector });
}

export function size() {
  return store.length;
}

export function search(queryVector, topK = 3) {
  const scored = store.map((record) => ({
    text: record.text,
    score: cosineSimilarity(queryVector, record.vector),
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, topK);
}
