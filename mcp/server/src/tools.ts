/**
 * Barrel module for all Voyage MCP tools.
 *
 * Each tool module exports:
 *   - `handle<Name>(client, args)` — a pure, testable handler that validates
 *     input, calls the Voyage client, and returns MCP tool content (or a
 *     redacted `toToolError` result on failure).
 *   - `register(server, client)` — binds the tool onto an McpServer instance.
 *
 * Import the pure handlers from here for unit testing, and the `register`
 * functions (via ./server.ts) when assembling the live server.
 */

export {
  handleEmbed,
  register as registerEmbed,
} from "./tools/voyage-embed.js";
export {
  handleRerank,
  register as registerRerank,
} from "./tools/voyage-rerank.js";
export {
  handleContextualized,
  register as registerContextualized,
} from "./tools/voyage-contextualized.js";
export {
  handleMultimodal,
  register as registerMultimodal,
} from "./tools/voyage-multimodal.js";
export {
  handleRequest,
  register as registerRequest,
} from "./tools/voyage-request.js";
