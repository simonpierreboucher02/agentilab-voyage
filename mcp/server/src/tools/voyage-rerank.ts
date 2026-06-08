// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VoyageClient, JsonBody } from "../voyage-client.js";
import {
  rerankInputSchema,
  rerankInputRawShape,
} from "../schemas/rerank.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Rerank documents by relevance to a query (POST /rerank).",
  "Provide `query`, `documents` (array of strings), optional `model`",
  "(default 'rerank-2.5'; 'rerank-2.5-lite' is faster/cheaper), `top_k`, and",
  "`return_documents`. Returns documents sorted by relevance_score with their indices.",
  "Ideal as a second-stage refinement over embedding/keyword search. COST NOTE: real, BILLED API call.",
].join(" ");

export async function handleRerank(client: VoyageClient, args: unknown) {
  try {
    const params = validateInput(rerankInputSchema, args, "voyage_rerank");
    const result = await client.rerank(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: VoyageClient): void {
  server.registerTool(
    "voyage_rerank",
    {
      description: DESCRIPTION,
      inputSchema: rerankInputRawShape,
    },
    (args: unknown) => handleRerank(client, args),
  );
}
