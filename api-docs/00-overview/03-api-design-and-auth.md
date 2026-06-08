# API Design & Authentication

> How the Voyage REST API is shaped: one base URL, four POST endpoints, bearer-token auth, JSON in and JSON out.

## Base URL

```
https://api.voyageai.com/v1
```

Every endpoint is a path under this base. All requests are **HTTPS POST** with a JSON body.

## Authentication

Authenticate with an API key in the `Authorization` header using the Bearer scheme:

```
Authorization: Bearer $VOYAGE_API_KEY
```

- Keys are created at [dashboard.voyageai.com](https://dashboard.voyageai.com).
- Keys are prefixed **`pa-`**.
- The key is sent on **every** request. There are no sessions or tokens to refresh.

> **Warning:** Never put a real key in client-side code, a public repo, or a URL query string. Keep it in an environment variable or secret manager. See [Authentication](../01-getting-started/02-authentication.md).

## Endpoints at a glance

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/v1/embeddings` | Text embeddings |
| `POST` | `/v1/rerank` | Reranking |
| `POST` | `/v1/contextualizedembeddings` | Contextualized chunk embeddings |
| `POST` | `/v1/multimodalembeddings` | Multimodal (text + image) embeddings |

> **Note:** There is **no `GET /models`** endpoint. Models are documented (see [Models overview](04-models-overview.md)), not enumerated via the API.

## Request shape

Always send these two headers plus a JSON body:

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "model": "voyage-3.5", "input": "hello world" }'
```

| Header | Value |
|--------|-------|
| `Authorization` | `Bearer $VOYAGE_API_KEY` (required) |
| `Content-Type` | `application/json` (required for POST bodies) |

## Response shape

All embedding-style responses use a consistent envelope:

```json
{
  "object": "list",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.021, -0.013, "..."] }
  ],
  "model": "voyage-3.5",
  "usage": { "total_tokens": 4 }
}
```

| Field | Meaning |
|-------|---------|
| `object` | Always `"list"` for the envelope. |
| `data` | One entry per input, each with its `index` and the `embedding` vector. |
| `model` | The model that served the request. |
| `usage.total_tokens` | Billable token count for this request. |

The `/rerank` endpoint returns `relevance_score` entries instead of embeddings — see [Rerank API](../02-api-reference/02-rerank.md).

## Errors

Non-2xx responses carry a JSON body. Two shapes exist:

```json
{ "detail": "Provided API key is invalid." }
```

```json
{ "detail": [ { "msg": "field required", "loc": ["body", "model"] } ] }
```

| Status | Meaning |
|--------|---------|
| `400` / `422` | Validation error (bad/missing params). |
| `401` | Invalid or missing API key. |
| `429` | Rate limit or quota exceeded. |
| `5xx` | Server-side error — retry with backoff. |

Full details: [Errors & rate limits](../02-api-reference/08-errors-and-rate-limits.md).

## Design principles

- **Stateless:** every request is self-contained; no server-side conversation state.
- **Batch-friendly:** `input` accepts an array — embed many texts in one call.
- **Deterministic:** the same input + model + parameters yields the same vector.
- **Flexible output:** pick `output_dimension` and `output_dtype` to control size and precision.

## Official SDKs

| Language | Package | Install |
|----------|---------|---------|
| Python | `voyageai` | `pip install voyageai` |
| JavaScript / TypeScript | — (use `fetch` / REST) | native `fetch` |

Voyage also integrates tightly with LangChain, LlamaIndex, and major vector databases. See [Integrations](../04-integrations/01-rag-pipeline.md).
