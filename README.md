# AI Doc-to-Podcast Generator

Convert any document into an AI-generated podcast — built from scratch to demonstrate **Agentic AI architecture** (no LangChain, no vector DB).

---

## Concepts Demonstrated

| Concept | Where |
|---|---|
| **Prompt Engineering** | `agents/*.agent.js` (strict system prompts) |
| **RAG (no vector DB)** | `rag/` — chunk → embed → in-memory store → cosine search |
| **Plan-and-Execute** | `planner.agent.js` (plan only) → `executor.agent.js` (writes sections) |
| **Reflection / Critic** | `reflection.agent.js` (fact-checks against context) |
| **MCP** | `mcp/mcpServer.js` + `mcp/mcpClient.js` (real `@modelcontextprotocol/sdk` over stdio) |
| **Text-to-Speech** | `tts/tts.service.js` (offline → `podcast.mp3`) |

---

## Architecture

```
Upload → Extract → Chunk → Embed → Store (memory)
      → Retriever → Planner Agent → Executor Agent (RAG per section)
      → Reflection Agent → Transcript → TTS → podcast.mp3
```

- The **transcript** and **podcast metadata** are saved **through MCP tools** (`saveTranscript`, `savePodcast`).

---

## Tech Stack

**Frontend:** React · Vite · Tailwind CSS · React Icons · Axios
**Backend:** Node.js · Express · ES Modules
**LLM:** OpenRouter + OpenAI SDK v6 → **Gemini 2.5 Flash**
**Other:** dotenv · multer · pdf-parse · fs-extra · @modelcontextprotocol/sdk · say · ffmpeg-static

> **Embeddings & TTS run locally** (no extra API keys). Embeddings use a small deterministic bag-of-words vectorizer; TTS uses your OS speech engine. The **only** key you need is an OpenRouter key.

---

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # (Windows: copy .env.example .env)
# open .env and paste your OpenRouter key
npm run dev
```

Backend runs at **http://localhost:5000**.

Get a free key at https://openrouter.ai/keys

### 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** (proxies `/api` and `/output` to the backend).

### 3. Use it

1. Open http://localhost:5173
2. Drag in a **PDF / TXT / Markdown** file.
3. Pick style, voice, length → **Generate Podcast**.
4. Watch the pipeline animate, read the transcript, and play/download the MP3.

---

## Project Structure

```
backend/
  server.js
  src/
    config/      env loading + validation
    routes/      HTTP endpoints
    controllers/ request/response handling
    services/    orchestrator (the pipeline brain)
    agents/      planner · executor · reflection
    rag/         extractor · chunker · embeddings · vectorStore · retriever
    llm/         OpenRouter client wrapper
    tts/         text-to-speech → mp3
    mcp/         MCP server + client
    tools/       tool implementations
    utils/       math (cosine) · logger
frontend/
  src/
    api/         axios client
    components/   Header · UploadZone · ConfigPanel · PipelineVisualizer
                 · PlannerView · TranscriptViewer · AudioPlayer · ExecutionLogs
    App.jsx      state + polling
```

---

## How RAG Works (no vector DB)

1. **Extract** text from the file.
2. **Chunk** into ~800-char overlapping pieces.
3. **Embed** each chunk into a 256-dim vector (deterministic hashing).
4. **Store** `{ text, vector }` in a plain in-memory array.
5. **Retrieve**: embed the query → **cosine similarity** vs every chunk → **top-K**.

`retrieveRelevantChunks(query)` is the single function the Executor uses.

---

## Notes

- **Windows-friendly:** TTS uses SAPI voices (David/Zira); WAV→MP3 via bundled ffmpeg.
- If a SAPI voice name isn't found, it falls back to the system default.
- Generated files land in `backend/output/` (`transcript.txt`, `podcast.mp3`, `podcast.json`).
```
