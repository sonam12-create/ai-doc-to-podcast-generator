export function chunkText(text, chunkSize = 800, overlap = 150) {
  const chunks = [];

  if (!text || text.length === 0) return chunks;

  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    const piece = text.slice(start, end).trim();

    if (piece.length > 0) {
      chunks.push(piece);
    }

    if (end === text.length) break;

    start = end - overlap;
  }

  return chunks;
}
