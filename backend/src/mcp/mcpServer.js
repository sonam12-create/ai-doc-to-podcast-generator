import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import {
  searchDocument,
  saveTranscript,
  savePodcast,
} from "../tools/documentTools.js";

const server = new Server(
  {
    name: "doc-to-podcast-tools",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "searchDocument",
        description:
          "Search the ingested document using RAG and return the most relevant chunks for a query.",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "What to search for" },
            topK: { type: "number", description: "How many chunks to return" },
          },
          required: ["query"],
        },
      },
      {
        name: "saveTranscript",
        description: "Save the final podcast transcript text to disk.",
        inputSchema: {
          type: "object",
          properties: {
            text: { type: "string", description: "The transcript text" },
          },
          required: ["text"],
        },
      },
      {
        name: "savePodcast",
        description: "Save metadata about the generated podcast audio to disk.",
        inputSchema: {
          type: "object",
          properties: {
            meta: { type: "object", description: "Podcast metadata object" },
          },
          required: ["meta"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result;

    switch (name) {
      case "searchDocument":
        result = await searchDocument(args.query, args.topK ?? 3);
        break;

      case "saveTranscript":
        result = await saveTranscript(args.text);
        break;

      case "savePodcast":
        result = await savePodcast(args.meta);
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [{ type: "text", text: JSON.stringify(result) }],
    };
  } catch (err) {
    return {
      content: [{ type: "text", text: JSON.stringify({ error: err.message }) }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);

console.error("[MCP Server] doc-to-podcast-tools running on stdio");
