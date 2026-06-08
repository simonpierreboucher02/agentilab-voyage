// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VoyageClient, JsonBody } from "../voyage-client.js";
import {
  embedInputSchema,
  embedInputRawShape,
} from "../schemas/embed.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Create embedding vectors for text (POST /embeddings).",
  "Provide `input` (a string or array of strings) and optional `model`",
  "(default 'voyage-3.5'; 'voyage-4-large' best quality, 'voyage-code-3' for code).",
  "Use `input_type` ('query'|'document') to optimize retrieval, plus optional",
  "`output_dimension` (256/512/1024/2048) and `output_dtype` (float/int8/binary/...).",
  "Returns one vector per input + token usage. COST NOTE: real, BILLED API call.",
].join(" ");

export async function handleEmbed(client: VoyageClient, args: unknown) {
  try {
    const params = validateInput(embedInputSchema, args, "voyage_embed");
    const result = await client.embeddings(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: VoyageClient): void {
  server.registerTool(
    "voyage_embed",
    {
      description: DESCRIPTION,
      inputSchema: embedInputRawShape,
    },
    (args: unknown) => handleEmbed(client, args),
  );
}
