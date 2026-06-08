// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VoyageClient, JsonBody } from "../voyage-client.js";
import {
  multimodalInputSchema,
  multimodalInputRawShape,
} from "../schemas/multimodal.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Create multimodal embeddings over text and images (POST /multimodalembeddings).",
  "Provide `inputs` as an array of { content: [...] } objects, where each content",
  "part is { type:'text', text } and/or { type:'image_url', image_url } /",
  "{ type:'image_base64', image_base64 }. Optional `model` (default 'voyage-multimodal-3'),",
  "`input_type`. Text and images land in the SAME vector space (for cross-modal search).",
  "COST NOTE: real, BILLED API call (text tokens + image pixels).",
].join(" ");

export async function handleMultimodal(client: VoyageClient, args: unknown) {
  try {
    const params = validateInput(
      multimodalInputSchema,
      args,
      "voyage_multimodal_embed",
    );
    const result = await client.multimodalEmbeddings(params as unknown as JsonBody);
    return toToolContent(result, `model "${String(params.model)}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: VoyageClient): void {
  server.registerTool(
    "voyage_multimodal_embed",
    {
      description: DESCRIPTION,
      inputSchema: multimodalInputRawShape,
    },
    (args: unknown) => handleMultimodal(client, args),
  );
}
