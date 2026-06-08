/**
 * MCP server assembly.
 *
 * NOTE: MCP SDK import paths may differ by @modelcontextprotocol/sdk version;
 * adjust imports if your installed version differs.
 *
 * Tool-module convention (followed by src/tools/*):
 *   Each tool module exports a `register(server: McpServer, client:
 *   VoyageClient)` function that registers exactly one tool on the provided
 *   server instance. This file imports those `register` functions and invokes
 *   each one.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { VoyageClient } from "./voyage-client.js";
import { logger } from "./logger.js";

import { register as registerEmbed } from "./tools/voyage-embed.js";
import { register as registerRerank } from "./tools/voyage-rerank.js";
import { register as registerContextualized } from "./tools/voyage-contextualized.js";
import { register as registerMultimodal } from "./tools/voyage-multimodal.js";
import { register as registerRequest } from "./tools/voyage-request.js";

export const SERVER_NAME = "voyage-mcp";
export const SERVER_VERSION = "1.0.0";

/**
 * Create and configure an {@link McpServer} with all Voyage tools
 * registered against the supplied client.
 */
export function createServer(client: VoyageClient): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Each register() attaches one tool to the server.
  registerEmbed(server, client);
  registerRerank(server, client);
  registerContextualized(server, client);
  registerMultimodal(server, client);
  registerRequest(server, client);

  logger.info("tools registered", {
    server: SERVER_NAME,
    version: SERVER_VERSION,
    tools: [
      "voyage_embed",
      "voyage_rerank",
      "voyage_contextualized_embed",
      "voyage_multimodal_embed",
      "voyage_request",
    ],
  });

  return server;
}
