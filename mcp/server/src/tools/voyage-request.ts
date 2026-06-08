// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { VoyageClient } from "../voyage-client.js";
import {
  requestInputSchema,
  requestInputRawShape,
} from "../schemas/request.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generic Voyage request — call ANY Voyage v1 endpoint not covered by a dedicated tool.",
  "Provide `path` (segment after the base URL, starting with '/'), `method` ('GET' default — set 'POST' for most Voyage endpoints),",
  "and optional `body`. The Authorization header is added automatically. Example:",
  "{ method:'POST', path:'/embeddings', body:{ input:['hi'], model:'voyage-3.5' } }.",
  "Use a dedicated tool (voyage_embed / voyage_rerank / voyage_contextualized_embed / voyage_multimodal_embed) when one exists.",
].join(" ");

export async function handleRequest(client: VoyageClient, args: unknown) {
  try {
    const params = validateInput(requestInputSchema, args, "voyage_request");
    const result = await client.requestEndpoint({
      method: params.method,
      path: params.path,
      ...(params.body !== undefined ? { body: params.body } : {}),
    });
    return toToolContent(result, `${params.method} "${params.path}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: VoyageClient): void {
  server.registerTool(
    "voyage_request",
    { description: DESCRIPTION, inputSchema: requestInputRawShape },
    (args: unknown) => handleRequest(client, args),
  );
}
