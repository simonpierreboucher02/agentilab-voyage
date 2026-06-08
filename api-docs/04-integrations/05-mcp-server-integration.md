# MCP Server Integration

> Expose the Voyage AI API to MCP-capable agents (Claude Desktop, Claude Code, etc.) via the `voyage-mcp` Node server — five tools covering every endpoint.

## What is it?

`voyage-mcp` is a production-ready **Model Context Protocol (MCP)** server written in TypeScript. It wraps the Voyage AI API so any MCP client can embed, rerank, and run multimodal/contextualized embeddings as tool calls — no custom HTTP code in the agent.

## The five tools

| Tool | Wraps | Purpose |
|------|-------|---------|
| `voyage_embed` | `POST /v1/embeddings` | Text embeddings (single or batch) |
| `voyage_rerank` | `POST /v1/rerank` | Rerank documents against a query |
| `voyage_contextualized_embed` | `POST /v1/contextualizedembeddings` | Contextualized chunk embeddings |
| `voyage_multimodal_embed` | `POST /v1/multimodalembeddings` | Text + image embeddings |
| `voyage_request` | any `/v1/*` path | Generic passthrough for endpoints not covered above |

## Install (no git clone)

Download the prebuilt single-file server:

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/voyage.mjs -o voyage-mcp.mjs
```

That's it — a self-contained `.mjs` you run with Node 18+.

## Configure

Set your API key as an environment variable:

```bash
export VOYAGE_API_KEY="pa-...your-key..."
```

| Env var | Required | Purpose |
|---------|----------|---------|
| `VOYAGE_API_KEY` | ✅ | Your Voyage `pa-` API key |

## Register with an MCP client

### Claude Desktop / Claude Code (`mcp` config)

```json
{
  "mcpServers": {
    "voyage": {
      "command": "node",
      "args": ["/absolute/path/to/voyage-mcp.mjs"],
      "env": {
        "VOYAGE_API_KEY": "pa-...your-key..."
      }
    }
  }
}
```

Restart the client; the five `voyage_*` tools become available to the agent.

## Tool details

### `voyage_embed`

| Param | Type | Notes |
|-------|------|-------|
| `model` | string | e.g. `voyage-3.5` |
| `input` | string \| string[] | text(s) |
| `input_type` | `query`\|`document` | optional |
| `output_dimension` | int | 256/512/1024/2048 |
| `output_dtype` | string | float/int8/uint8/binary/ubinary |
| `truncation` | bool | optional |

### `voyage_rerank`

| Param | Type | Notes |
|-------|------|-------|
| `model` | string | e.g. `rerank-2.5` |
| `query` | string | required |
| `documents` | string[] | required |
| `top_k` | int | optional |
| `return_documents` | bool | optional |

### `voyage_contextualized_embed`

| Param | Type | Notes |
|-------|------|-------|
| `model` | string | `voyage-context-3` |
| `inputs` | string[][] | docs × chunks |
| `input_type` | string | optional |
| `output_dimension` / `output_dtype` | — | optional |

### `voyage_multimodal_embed`

| Param | Type | Notes |
|-------|------|-------|
| `model` | string | `voyage-multimodal-3` |
| `inputs` | object[] | each with a `content` array of text/image parts |
| `input_type` | string | optional |

### `voyage_request` (generic passthrough)

| Param | Type | Notes |
|-------|------|-------|
| `method` | `GET`\|`POST` | default `GET` |
| `path` | string | must start with `/`, URL-safe only (no protocol or traversal) |
| `body` | object | JSON body for POST |

Use it for any endpoint the dedicated tools don't cover.

## Example agent prompts

> "Embed these three product descriptions with `voyage-3.5` and tell me which two are most similar."

> "Rerank these 8 search results against the query 'refund policy' using `rerank-2.5` and return the top 3."

The agent calls `voyage_embed` / `voyage_rerank` under the hood and reasons over the results.

## Security notes

> **Warning:** The server reads `VOYAGE_API_KEY` from its environment. Never commit it. The `voyage_request` path is validated to a safe shape (must start with `/`, no protocol, no `..` traversal) so only `https://api.voyageai.com/v1<path>` can be reached.

## Related

- [All endpoints](../02-api-reference/09-all-endpoints.md)
- [Anthropic Claude RAG](04-anthropic-claude-rag.md)
