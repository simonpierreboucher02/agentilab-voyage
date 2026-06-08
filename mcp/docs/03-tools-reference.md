---
title: Tools Reference
featured: true
---

# 03 — Tools Reference

The Voyage MCP server exposes **5 tools**. Each maps to a Voyage REST endpoint under the base `https://api.voyageai.com/v1`. All requests authenticate with `Authorization: Bearer <VOYAGE_API_KEY>`. Every tool's output is **redacted** so the key never leaks, and errors surface as a typed envelope (see [Error Handling](05-error-handling.md)).

| # | Tool | Mapped endpoint |
|---|------|-----------------|
| 1 | [`voyage_embed`](#1-voyage_embed) | `POST /embeddings` |
| 2 | [`voyage_rerank`](#2-voyage_rerank) | `POST /rerank` |
| 3 | [`voyage_contextualized_embed`](#3-voyage_contextualized_embed) | `POST /contextualizedembeddings` |
| 4 | [`voyage_multimodal_embed`](#4-voyage_multimodal_embed) | `POST /multimodalembeddings` |
| 5 | [`voyage_request`](#5-voyage_request) | *any endpoint* |

---

## Error envelope (all tools)

When a tool fails, it returns:

```json
{ "isError": true, "content": [ { "type": "text", "text": "{\"error\":{\"type\":\"auth\",\"message\":\"...\"}}" } ] }
```

The `text` is a JSON string carrying a typed error (`auth` / `validation` / `rate_limit` / `timeout` / `server` / `network`). The API key is redacted from the message.

---

## A note on `input_type` (read this first)

Three of the tools accept `input_type`, with values `"query"` or `"document"` (or omitted). When set, Voyage prepends a task-specific instruction before vectorizing, which improves retrieval quality.

> **Match `input_type` across indexing and querying.** Embed your corpus with `"document"`; embed the user's search string with `"query"`. Mixing them — or using `"query"` for both — degrades retrieval. This is the single most common quality mistake. See [Agent Usage](06-agent-usage.md).

---

## 1. `voyage_embed`

**Description.** Produce dense embedding vectors for one or more text inputs.

**When to use.** For semantic search, RAG, clustering, classification, and similarity — embed documents (with `input_type: "document"`) and queries (with `input_type: "query"`), then compare vectors.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `input` | string \| string[] | **Yes** | One string or an array of strings to embed. Batch for efficiency. |
| `model` | string | No | Default `voyage-3.5`. E.g. `voyage-4-large`, `voyage-code-3`, `voyage-finance-2`, `voyage-law-2`. |
| `input_type` | string | No | `"query"` or `"document"`. Match across index/query. Omit for symmetric tasks. |
| `output_dimension` | number | No | `256`, `512`, `1024`, or `2048` (Matryoshka). Smaller = cheaper storage / faster search. |
| `output_dtype` | string | No | `"float"` (default), `"int8"`, `"uint8"`, `"binary"`, `"ubinary"`. Quantized dtypes shrink storage. |
| `truncation` | boolean | No | Whether to truncate inputs that exceed the model's context (vs. erroring). |

**Output shape:**

```json
{
  "object": "list",
  "model": "voyage-3.5",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.0123, -0.0456, "...1024 dims..."] }
  ],
  "usage": { "total_tokens": 8 }
}
```

One `data[]` entry per input, in input order. `voyage-3.5` returns **1024-dimensional** vectors by default.

**Example input (batch documents):**

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": [
      "Voyage embeddings power semantic search.",
      "rerank-2.5 reorders candidates by relevance."
    ],
    "model": "voyage-3.5",
    "input_type": "document"
  }
}
```

**Example input (reduced dimension, code model):**

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": "def add(a, b): return a + b",
    "model": "voyage-code-3",
    "output_dimension": 256
  }
}
```

> Live-verified: `voyage-3.5` returns 1024-dim vectors; `voyage-3-large` with `output_dimension: 256` returns 256-dim vectors; `voyage-4-large` works.

**Common errors:** `401` (bad key), `422` (empty/oversized input, invalid `output_dimension`), `429` (rate limit).

---

## 2. `voyage_rerank`

**Description.** Reorder a list of candidate documents by their relevance to a query. Returns documents sorted by `relevance_score` (descending).

**When to use.** As the **precision layer** in RAG: retrieve a broad set of candidates with `voyage_embed` + vector search, then rerank the top N to surface the truly relevant ones before sending them to an LLM.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | string | **Yes** | The search query. |
| `documents` | string[] | **Yes** | Candidate documents to score and reorder. |
| `model` | string | No | Default `rerank-2.5`. Use `rerank-2.5-lite` for lower cost. |
| `top_k` | number | No | Return only the top K results. Omit to return all, reordered. |
| `return_documents` | boolean | No | If true, include the document text in each result. |
| `truncation` | boolean | No | Truncate over-long documents instead of erroring. |

**Output shape:**

```json
{
  "object": "list",
  "model": "rerank-2.5",
  "data": [
    { "index": 1, "relevance_score": 0.92, "document": "..." },
    { "index": 0, "relevance_score": 0.41, "document": "..." }
  ],
  "usage": { "total_tokens": 57 }
}
```

`data[]` is **sorted by `relevance_score`**. `index` refers to the position in the original `documents` array. `document` is present only when `return_documents` is true.

**Example input:**

```json
{
  "name": "voyage_rerank",
  "arguments": {
    "query": "Which model is best for source code?",
    "documents": [
      "voyage-3.5 is a general-purpose embedding model.",
      "voyage-code-3 is optimized for source code retrieval.",
      "rerank-2.5 reorders documents by relevance."
    ],
    "model": "rerank-2.5",
    "top_k": 2,
    "return_documents": true
  }
}
```

**Example output:**

```json
{
  "object": "list",
  "model": "rerank-2.5",
  "data": [
    { "index": 1, "relevance_score": 0.89, "document": "voyage-code-3 is optimized for source code retrieval." },
    { "index": 0, "relevance_score": 0.37, "document": "voyage-3.5 is a general-purpose embedding model." }
  ],
  "usage": { "total_tokens": 41 }
}
```

> Live-verified: `rerank-2.5` returns documents sorted by descending `relevance_score`.

**Common errors:** `401` (bad key), `422` (empty `documents`), `429` (rate limit).

---

## 3. `voyage_contextualized_embed`

**Description.** Embed document **chunks together with their surrounding context**, so each chunk's vector reflects the whole document — not just the isolated chunk. Built on `voyage-context-3`.

**When to use.** Long-document RAG where naive per-chunk embedding loses context (e.g. a chunk says "it increased 12%" without naming the subject). Contextualized embeddings keep the chunk grounded in its document.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `inputs` | array of (array of string) | **Yes** | A list of **documents**, where each document is a list of its **chunk strings**, e.g. `[["chunk1","chunk2"], ["docB-chunk1"]]`. |
| `model` | string | No | Default `voyage-context-3`. |
| `input_type` | string | No | `"query"` or `"document"`. Match across index/query. |
| `output_dimension` | number | No | `256`, `512`, `1024`, or `2048`. |
| `output_dtype` | string | No | `"float"` (default), `"int8"`, `"uint8"`, `"binary"`, `"ubinary"`. |

> The outer array groups chunks by document. Each inner array is one document's ordered chunks; chunks within a document share context.

**Output shape:**

```json
{
  "object": "list",
  "model": "voyage-context-3",
  "data": [
    {
      "object": "list",
      "index": 0,
      "data": [
        { "object": "embedding", "index": 0, "embedding": [0.01, -0.02, "..."] },
        { "object": "embedding", "index": 1, "embedding": [0.03, 0.04, "..."] }
      ]
    }
  ],
  "usage": { "total_tokens": 24 }
}
```

Results are grouped per document, then per chunk — preserving the input structure.

**Example input:**

```json
{
  "name": "voyage_contextualized_embed",
  "arguments": {
    "inputs": [
      [
        "Acme reported strong Q3 results.",
        "Revenue increased 12% year over year.",
        "Management raised full-year guidance."
      ]
    ],
    "model": "voyage-context-3",
    "input_type": "document"
  }
}
```

> Live-verified: `voyage-context-3` returns one embedding per chunk, grouped by document.

**Common errors:** `401` (bad key), `422` (malformed `inputs` shape — must be an array of arrays), `429` (rate limit).

---

## 4. `voyage_multimodal_embed`

**Description.** Embed interleaved **text and images** into a single shared vector space, so a text query can retrieve images and vice versa. Built on `voyage-multimodal-3`.

**When to use.** Multimodal search and RAG over screenshots, diagrams, product photos, or PDF pages — alongside text.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `inputs` | array of `{ content: [parts] }` | **Yes** | A list of inputs; each has a `content` array of parts. A part is one of: `{ "type": "text", "text": "..." }`, `{ "type": "image_url", "image_url": "..." }`, or `{ "type": "image_base64", "image_base64": "..." }`. |
| `model` | string | No | Default `voyage-multimodal-3`. |
| `input_type` | string | No | `"query"` or `"document"`. Match across index/query. |

**Output shape:**

```json
{
  "object": "list",
  "model": "voyage-multimodal-3",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.01, -0.02, "...1024 dims..."] }
  ],
  "usage": { "total_tokens": 30 }
}
```

One vector per input (each input may interleave text and images). `voyage-multimodal-3` returns **1024-dimensional** vectors.

**Example input (text + image URL):**

```json
{
  "name": "voyage_multimodal_embed",
  "arguments": {
    "inputs": [
      { "content": [
        { "type": "text", "text": "A red bicycle leaning on a brick wall" },
        { "type": "image_url", "image_url": "https://example.com/bike.jpg" }
      ] }
    ],
    "model": "voyage-multimodal-3",
    "input_type": "document"
  }
}
```

**Example input (base64 image):**

```json
{
  "name": "voyage_multimodal_embed",
  "arguments": {
    "inputs": [
      { "content": [ { "type": "image_base64", "image_base64": "data:image/png;base64,iVBORw0KGgo..." } ] }
    ]
  }
}
```

> Live-verified: `voyage-multimodal-3` returns 1024-dim vectors for interleaved text+image inputs.

**Common errors:** `401` (bad key), `422` (malformed `content` parts, unreachable image URL), `429` (rate limit).

---

## 5. `voyage_request` (generic escape hatch)

**Description.** Call **any** Voyage endpoint not covered by the dedicated tools. The server prepends the base URL, attaches the auth header, and applies the same robustness (timeout, retries, redaction, typed errors).

**When to use.** For new or uncommon endpoints, or to send a raw body shape the dedicated tools don't expose. For Voyage's POST endpoints, set `method: "POST"`.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | HTTP method, `GET` or `POST`. **Default `GET`** — use `POST` for Voyage's embedding/rerank endpoints. |
| `path` | string | **Yes** | Endpoint path relative to base, e.g. `/embeddings`, `/rerank`. |
| `body` | object | No | JSON request body (for `POST`). |

**Output shape:** the raw JSON returned by the endpoint.

### Example A — embeddings via passthrough

```json
{
  "name": "voyage_request",
  "arguments": {
    "method": "POST",
    "path": "/embeddings",
    "body": { "input": ["hello world"], "model": "voyage-3.5", "input_type": "document" }
  }
}
```

### Example B — rerank via passthrough

```json
{
  "name": "voyage_request",
  "arguments": {
    "method": "POST",
    "path": "/rerank",
    "body": { "query": "best code model", "documents": ["voyage-code-3", "voyage-3.5"], "model": "rerank-2.5" }
  }
}
```

> Remember: the default `method` is `GET`. Voyage's core endpoints are **POST** — set `method: "POST"` explicitly.

**Common errors:** mirrors the underlying endpoint — `400`, `401`, `404`, `422`, `429`, `5xx`.

---

## Status codes (summary)

| Code | Meaning |
|------|---------|
| `400` / `422` | Validation / bad request |
| `401` | Missing/invalid API key |
| `404` | Unknown model or endpoint |
| `429` | Rate limited (server retries with backoff) |
| `5xx` | Server error (server retries with backoff) |

See [Error Handling](05-error-handling.md).

> Verification needed: confirm exact field names per endpoint with <https://docs.voyageai.com>.
