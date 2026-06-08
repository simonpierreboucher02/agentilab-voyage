---
title: Voyage AI MCP Server
featured: true
---

# Voyage AI MCP Server

> **One key. One protocol. State-of-the-art retrieval.**
> The Voyage AI MCP server lets any MCP-capable agent (Claude Desktop, Claude Code, Cursor, and other clients) call **Voyage AI** — text embeddings, reranking, contextualized chunk embeddings, and multimodal (text+image) embeddings — through a single typed interface, with automatic retries and strict key redaction.

This server speaks the **Model Context Protocol (MCP)** over **stdio**. It is a standalone **Node.js** package (`voyage-mcp`, Node ≥ 18, built on `@modelcontextprotocol/sdk` + `zod`) that wraps the Voyage REST API (`https://api.voyageai.com/v1`) and exposes **5 tools** an agent can call directly to power semantic search and RAG.

---

## What it does

Voyage AI builds the embedding and reranking models **recommended by Anthropic** for retrieval. Instead of wiring up an HTTP client, auth, retries, and redaction yourself, the MCP server brings the whole retrieval surface *inside your agent*:

- **Embed text** — `voyage_embed` turns strings into dense vectors (`voyage-3.5` → 1024-dim by default; `voyage-4-large`, `voyage-code-3`, and more), with configurable `output_dimension` (Matryoshka) and quantized `output_dtype`.
- **Rerank results** — `voyage_rerank` reorders candidate documents by relevance to a query (`rerank-2.5`), returning relevance scores — the precision layer on top of vector search.
- **Contextualized chunks** — `voyage_contextualized_embed` embeds chunks *with their surrounding document context* (`voyage-context-3`) for sharper long-document retrieval.
- **Multimodal embeddings** — `voyage_multimodal_embed` embeds interleaved **text and images** into one shared vector space (`voyage-multimodal-3`).
- **Reach anything** — `voyage_request`, a generic passthrough to *any* Voyage endpoint.

### Key feature

> **The full Voyage retrieval stack — embed, rerank, contextualized chunks, multimodal — behind ONE key, with typed errors and key redaction.**

---

## MCP vs. Skill

This package ships in two complementary forms. Use both together.

| Aspect | **MCP Server** (this doc) | **Agent Skill** |
|--------|---------------------------|-----------------|
| What it is | A running process exposing 5 callable tools over stdio | A markdown knowledge file teaching an agent *how* to use Voyage well |
| Provides | Live API access (embed, rerank, contextualized, multimodal, generic) | Workflows, model-selection strategy, RAG design, error recipes |
| Runtime | Node.js process launched by the MCP client | No process — read by the agent as guidance |
| When | You need the agent to actually call Voyage | You want the agent to reason about *which* model, *how*, *what to do on error* |
| Location | `content/voyage/mcp/` | `content/voyage/skill/` |

The MCP server is the **hands**; the skill is the **playbook**.

---

## The 5 tools

| # | Tool | Arguments | Mapped endpoint | Purpose |
|---|------|-----------|-----------------|---------|
| 1 | `voyage_embed` | `input`, `model?`, `input_type?`, `output_dimension?`, `output_dtype?`, `truncation?` | `POST /embeddings` | Text embeddings (one vector per input) |
| 2 | `voyage_rerank` | `query`, `documents`, `model?`, `top_k?`, `return_documents?`, `truncation?` | `POST /rerank` | Reorder documents by relevance score |
| 3 | `voyage_contextualized_embed` | `inputs`, `model?`, `input_type?`, `output_dimension?`, `output_dtype?` | `POST /contextualizedembeddings` | Contextualized chunk embeddings |
| 4 | `voyage_multimodal_embed` | `inputs`, `model?`, `input_type?` | `POST /multimodalembeddings` | Text + image embeddings |
| 5 | `voyage_request` | `method?`, `path`, `body?` | *any endpoint* | Generic escape hatch |

See [Tools Reference](docs/03-tools-reference.md) for full schemas, output shapes, and example I/O.

---

## Install

Install directly from AgentiLab. **No `git clone` required.**

### Option A — Prebuilt single-file bundle (Node only, recommended)

The fastest path. Downloads one self-contained ES module that needs only Node.js 18+.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/voyage.mjs -o voyage-mcp.mjs
# Run with:
VOYAGE_API_KEY=pa-your-key node voyage-mcp.mjs
```

### Option B — One-command installer

```bash
curl -fsSL https://www.agentilab.ai/fetch/voyage/install.sh | bash
```

The installer fetches the package, installs dependencies if needed, and prints the path to run. Full walkthrough in [Installation](docs/01-installation.md).

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VOYAGE_API_KEY` | **Yes** | — | Your Voyage key (prefixed `pa-`). Get one at <https://dashboard.voyageai.com> |
| `VOYAGE_API_BASE_URL` | No | `https://api.voyageai.com/v1` | API base URL (proxy / gateway override) |
| `VOYAGE_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds |
| `VOYAGE_MAX_RETRIES` | No | `3` | Retry attempts for `429`/`5xx`/timeout/network |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`debug`, `info`, `warn`, `error`) |

> Never hardcode your key in source or config that lands in version control. Use the placeholder `pa-your-key` and inject the real value via your client's secret store. See [Security](docs/04-security.md).

---

## Claude Desktop config

Add this to your `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "voyage": {
      "command": "node",
      "args": ["/absolute/path/to/voyage-mcp.mjs"],
      "env": { "VOYAGE_API_KEY": "pa-your-key" }
    }
  }
}
```

A ready-to-edit copy lives at [`examples/claude-desktop-config.json`](examples/claude-desktop-config.json).

---

## Example tool calls

### Embed text (default model `voyage-3.5`)

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": ["The cat sat on the mat.", "A feline rested on the rug."],
    "input_type": "document"
  }
}
```

**Output (shape):**

```json
{
  "object": "list",
  "model": "voyage-3.5",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.012, -0.044, "...1024 dims..."] },
    { "object": "embedding", "index": 1, "embedding": [0.021, 0.009, "..."] }
  ],
  "usage": { "total_tokens": 16 }
}
```

### Rerank candidates (default model `rerank-2.5`)

```json
{
  "name": "voyage_rerank",
  "arguments": {
    "query": "Which model generates code?",
    "documents": [
      "voyage-3.5 is a general-purpose embedding model.",
      "voyage-code-3 is optimized for source code.",
      "rerank-2.5 reorders documents by relevance."
    ],
    "top_k": 2
  }
}
```

See the [examples folder](examples/) for embed, rerank, and full RAG-pipeline walkthroughs.

---

## Default models & model ids

- **Embeddings** default to **`voyage-3.5`** (1024-dim). Use `voyage-4-large` for top quality, `voyage-code-3` for code, `voyage-finance-2`/`voyage-law-2` for domains.
- **Rerank** defaults to **`rerank-2.5`** (use `rerank-2.5-lite` for cost).
- **Contextualized** defaults to **`voyage-context-3`**; **multimodal** defaults to **`voyage-multimodal-3`**.
- `input_type` (`query` / `document`) must **match** between indexing and querying. See [Agent Usage](docs/06-agent-usage.md).

---

## Security — key redaction

The server treats your `VOYAGE_API_KEY` as a secret:

- It **redacts** the key from logs and error messages, so it never leaks into transcripts.
- The key is read only from the `VOYAGE_API_KEY` environment variable — never accepted as a tool argument.
- **All** tool output passes through redaction, so even a generic `voyage_request` response cannot echo the key.

Details in [Security](docs/04-security.md).

---

## Troubleshooting (quick)

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `401` unauthorized | Missing/invalid `VOYAGE_API_KEY` | Set a valid `pa-` key from <https://dashboard.voyageai.com> |
| `404` model not found | Wrong/stale model id | Use a current id (`voyage-3.5`, `rerank-2.5`, …) |
| `422` validation | Bad arguments | Check the schema in [Tools Reference](docs/03-tools-reference.md) |
| `429` rate limited | Too many requests | Server retries with backoff; slow down |
| Poor retrieval quality | `input_type` mismatch | Use `document` at index, `query` at search |

Full guide: [Troubleshooting](docs/08-troubleshooting.md).

---

## Documentation map

- [01 — Installation](docs/01-installation.md)
- [02 — Configuration](docs/02-configuration.md)
- [03 — Tools Reference](docs/03-tools-reference.md) *(featured)*
- [04 — Security](docs/04-security.md)
- [05 — Error Handling](docs/05-error-handling.md)
- [06 — Agent Usage](docs/06-agent-usage.md)
- [07 — Production Deployment](docs/07-production-deployment.md)
- [08 — Troubleshooting](docs/08-troubleshooting.md)
- Examples: [embed](examples/embed-example.md) · [rerank](examples/rerank-example.md) · [RAG pipeline](examples/rag-pipeline-example.md)

> Verification needed: confirm current model ids, pricing, and endpoint fields with <https://docs.voyageai.com>.
</invoke>
