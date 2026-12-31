import OpenAI from "openai";
import { env } from "../config/env.js";

let client = null;

function getClient() {
  if (client) return client;

  if (!env.OPENROUTER_API_KEY || env.OPENROUTER_API_KEY === "your_openrouter_key_here") {
    throw new Error(
      "OPENROUTER_API_KEY is not set. Copy backend/.env.example to backend/.env and add your key from https://openrouter.ai/keys"
    );
  }

  client = new OpenAI({
    apiKey: env.OPENROUTER_API_KEY,
    baseURL: env.OPENROUTER_BASE_URL,
    defaultHeaders: {
      "HTTP-Referer": env.APP_URL,
      "X-Title": env.APP_NAME,
    },
  });

  return client;
}

export async function chat({ system, user, temperature = 0.7 }) {
  const response = await getClient().chat.completions.create({
    model: env.LLM_MODEL,
    temperature,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });

  const text = response?.choices?.[0]?.message?.content ?? "";
  return text.trim();
}
