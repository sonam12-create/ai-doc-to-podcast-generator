import fs from "fs-extra";
import path from "path";

import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

export async function extractText(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".pdf") {
    return await extractPdf(filePath);
  }

  if (ext === ".txt" || ext === ".md" || ext === ".markdown") {
    const text = await fs.readFile(filePath, "utf-8");
    return cleanText(text);
  }

  throw new Error(
    `Unsupported file type "${ext}". Please upload a PDF, TXT, or Markdown file.`
  );
}

async function extractPdf(filePath) {
  const dataBuffer = await fs.readFile(filePath);

  try {
    const parsed = await pdfParse(dataBuffer);
    if (parsed.text && parsed.text.trim().length > 0) {
      return cleanText(parsed.text);
    }
  } catch (err) {
  }

  try {
    const parsed = await pdfParse(dataBuffer, {
      version: false,
    });
    if (parsed.text && parsed.text.trim().length > 0) {
      return cleanText(parsed.text);
    }
    throw new Error("no extractable text");
  } catch (err) {
    throw new Error(
      "Could not read this PDF — it appears to be corrupted, password-protected, " +
        "or image-only (scanned). Try re-saving/exporting it as a fresh PDF, or " +
        "upload a TXT or Markdown file instead."
    );
  }
}

function cleanText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
