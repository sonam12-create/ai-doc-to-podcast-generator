import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { env, validateEnv } from "./src/config/env.js";
import podcastRoutes from "./src/routes/podcast.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

validateEnv();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/output", express.static(path.join(__dirname, "output")));

app.use("/api", podcastRoutes);

app.get("/", (req, res) => {
  res.json({ status: "ok", service: env.APP_NAME });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(400).json({ error: err.message });
});

app.listen(env.PORT, () => {
  console.log(`\n🎙️  ${env.APP_NAME}`);
  console.log(`✅ Backend running at http://localhost:${env.PORT}`);
  console.log(`📡 Model: ${env.LLM_MODEL} (via OpenRouter)\n`);
});
