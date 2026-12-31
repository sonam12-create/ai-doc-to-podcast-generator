import dotenv from "dotenv";

dotenv.config();

function get(key, fallback = undefined) {
  const value = process.env[key];
  return value !== undefined && value !== "" ? value : fallback;
}

export const env = {
  OPENROUTER_API_KEY: get("OPENROUTER_API_KEY"),
  OPENROUTER_BASE_URL: get("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1"),
  LLM_MODEL: get("LLM_MODEL", "google/gemini-2.5-flash"),

  PORT: Number(get("PORT", 5000)),

  APP_URL: get("APP_URL", "http://localhost:5173"),
  APP_NAME: get("APP_NAME", "AI Doc-to-Podcast Generator"),
};

export function validateEnv() {
  const problems = [];

  if (!env.OPENROUTER_API_KEY || env.OPENROUTER_API_KEY === "your_openrouter_key_here") {
    problems.push(
      "OPENROUTER_API_KEY is missing. Copy .env.example to .env and add your key from https://openrouter.ai/keys"
    );
  }

  if (problems.length > 0) {
    console.warn("\nEnvironment configuration warnings:");
    for (const p of problems) console.warn("   - " + p);
    console.warn("");
  }

  return problems.length === 0;
}
