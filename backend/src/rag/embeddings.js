const VECTOR_SIZE = 256;

function hashString(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return hash >>> 0;
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

export function embedText(text) {
  const vector = new Array(VECTOR_SIZE).fill(0);

  const tokens = tokenize(text);
  for (const token of tokens) {
    const index = hashString(token) % VECTOR_SIZE;
    vector[index] += 1;
  }

  let magnitude = 0;
  for (const v of vector) magnitude += v * v;
  magnitude = Math.sqrt(magnitude);

  if (magnitude > 0) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] = vector[i] / magnitude;
    }
  }

  return vector;
}

export function embedMany(texts) {
  return texts.map((t) => embedText(t));
}
