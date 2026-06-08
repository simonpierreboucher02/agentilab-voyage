# All Endpoints

> A single-page reference of every Voyage AI endpoint, its purpose, required fields, and response shape.

Base URL: `https://api.voyageai.com/v1` · Auth: `Authorization: Bearer $VOYAGE_API_KEY` · All requests are `POST` with a JSON body.

## Summary

| Method | Path | Purpose | Key models |
|--------|------|---------|------------|
| `POST` | `/v1/embeddings` | Text embeddings | `voyage-3.5`, `voyage-4-large`, `voyage-code-3` |
| `POST` | `/v1/rerank` | Reranking | `rerank-2.5`, `rerank-2.5-lite` |
| `POST` | `/v1/contextualizedembeddings` | Chunk embeddings w/ context | `voyage-context-3` |
| `POST` | `/v1/multimodalembeddings` | Text + image embeddings | `voyage-multimodal-3` |

> There is **no `GET /models`** endpoint. Models are documented, not listed via the API.

---

## POST /v1/embeddings

**Body:**

```json
{
  "model": "voyage-3.5",
  "input": "string or [array of strings]",
  "input_type": "query | document (optional)",
  "output_dimension": 256,
  "output_dtype": "float | int8 | uint8 | binary | ubinary",
  "truncation": true
}
```

**Response:** `{ object:"list", data:[{object:"embedding", index, embedding:[...]}], model, usage:{ total_tokens } }`

Full reference: [Embeddings](01-embeddings.md)

---

## POST /v1/rerank

**Body:**

```json
{
  "model": "rerank-2.5",
  "query": "string",
  "documents": ["doc a", "doc b"],
  "top_k": 5,
  "return_documents": false,
  "truncation": true
}
```

**Response:** `{ object:"list", data:[{index, relevance_score, document?}], model, usage:{ total_tokens } }` — sorted by `relevance_score` descending.

Full reference: [Rerank](02-rerank.md)

---

## POST /v1/contextualizedembeddings

**Body:**

```json
{
  "model": "voyage-context-3",
  "inputs": [["doc1 chunk1", "doc1 chunk2"], ["doc2 chunk1"]],
  "input_type": "query | document (optional)",
  "output_dimension": 1024,
  "output_dtype": "float"
}
```

**Response:** nested — `{ object:"list", data:[{ object:"list", index, data:[{object:"embedding", index, embedding:[...]}] }], model, usage:{ total_tokens } }`

Full reference: [Contextualized embeddings](03-contextualized-embeddings.md)

---

## POST /v1/multimodalembeddings

**Body:**

```json
{
  "model": "voyage-multimodal-3",
  "inputs": [
    { "content": [
      { "type": "text", "text": "a caption" },
      { "type": "image_url", "image_url": "https://..." }
    ] }
  ],
  "input_type": "query | document (optional)"
}
```

Content part types: `text` (`text`), `image_url` (`image_url`), `image_base64` (`image_base64`).

**Response:** `{ object:"list", data:[{object:"embedding", index, embedding:[...]}], model, usage:{ text_tokens, image_pixels, total_tokens } }`

Full reference: [Multimodal embeddings](04-multimodal-embeddings.md)

---

## Common headers

| Header | Required | Value |
|--------|----------|-------|
| `Authorization` | ✅ | `Bearer $VOYAGE_API_KEY` |
| `Content-Type` | ✅ | `application/json` |

## Common errors

| Status | Meaning |
|--------|---------|
| `400`/`422` | Validation |
| `401` | Bad key |
| `429` | Rate limit / quota |
| `5xx` | Server error (retry) |

See [Errors & rate limits](08-errors-and-rate-limits.md).
