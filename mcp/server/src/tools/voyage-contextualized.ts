// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VoyageClient, JsonBody } from "../voyage-client.js";
import {
  contextualizedInputSchema,
  contextualizedInputRawShape,
} from "../schemas/contextualized.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Create contextualized chunk embeddings (POST /contextualizedembeddings).",
  "Each chunk is embedded with awareness of the other chunks in its document,",
  "improving retrieval over long documents. Provide `inputs` as an array of",
  "documents where each document is an array of chunk strings (e.g. [[\"chunk1\",\"chunk2\"]]),",
  "optional `model` (default 'voyage-context-3'), `input_type`, `output_dimension`, `output_dtype`.",
  "COST NOTE: real, BILLED API call.",
].join(" ");

export async function handleContextualized(client: VoyageClient, args: unknown) {
  try {
    const params = validateInput(
      contextualizedInputSchema,
      args,
      "voyage_contextualized_embed",
    );
    const result = await client.contextualizedEmbeddings(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: VoyageClient): void {
  server.registerTool(
    "voyage_contextualized_embed",
    {
      description: DESCRIPTION,
      inputSchema: contextualizedInputRawShape,
    },
    (args: unknown) => handleContextualized(client, args),
  );
}
