import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVER_PATH = path.join(__dirname, "mcpServer.js");

let client = null;
let transport = null;

export async function connectMcp() {
  if (client) return client;

  transport = new StdioClientTransport({
    command: process.execPath,
    args: [SERVER_PATH],
  });

  client = new Client(
    { name: "doc-to-podcast-agent", version: "1.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  return client;
}

export async function callTool(name, args) {
  if (!client) await connectMcp();

  const response = await client.callTool({
    name,
    arguments: args,
  });

  const textPart = response?.content?.[0]?.text ?? "{}";
  try {
    return JSON.parse(textPart);
  } catch {
    return textPart;
  }
}

export async function disconnectMcp() {
  try {
    if (client) await client.close();
  } finally {
    client = null;
    transport = null;
  }
}
