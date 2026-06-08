# Rerank

> `POST /v1/rerank` — score a query against candidate documents with a cross-encoder and return them sorted by relevance.

## Endpoint

```
POST https://api.voyageai.com/v1/rerank
```

Headers: `Authorization: Bearer $VOYAGE_API_KEY`, `Content-Type: application/json`.

## Why rerank?

Vector search is fast but approximate — it compares two independently-computed embeddings. A **reranker** is a *cross-encoder*: it reads the query and each candidate **together**, producing a far more accurate relevance score. The standard pattern:

1. Retrieve 50–100 candidates by vector search (cheap, fast).
2. Rerank them with `rerank-2.5` (slower, precise).
3. Keep the top 5–10 for your LLM.

## Minimal request

```bash
curl https://api.voyageai.com/v1/rerank \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "rerank-2.5",
    "query": "What is the capital of France?",
    "documents": [
      "Paris is the capital and most populous city of France.",
      "Berlin is the capital of Germany.",
      "The Eiffel Tower is in Paris."
    ],
    "top_k": 2
  }'
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | `rerank-2.5`, `rerank-2.5-lite`, `rerank-2`, `rerank-2-lite`. |
| `query` | string | ✅ | The search query. |
| `documents` | string[] | ✅ | Candidate documents to score (up to 1,000). |
| `top_k` | int | — | Return only the top *k* results. Defaults to all. |
| `return_documents` | bool | — | If `true`, include each document's text in the response. Default `false`. |
| `truncation` | bool | — | `true` (default) truncates over-length inputs; `false` errors. |

## Response body

```json
{
  "object": "list",
  "data": [
    { "index": 0, "relevance_score": 0.97 },
    { "index": 2, "relevance_score": 0.81 }
  ],
  "model": "rerank-2.5",
  "usage": { "total_tokens": 47 }
}
```

| Field | Description |
|-------|-------------|
| `data[]` | Results **sorted by `relevance_score` descending**. |
| `data[].index` | Index into your original `documents` array. |
| `data[].relevance_score` | Relevance of that document to the query (higher = more relevant). |
| `data[].document` | The document text — only present when `return_documents: true`. |
| `usage.total_tokens` | Billable tokens (query + all documents). |

> **Note:** `data` is already sorted. Use `index` to map back to your original list (and to its metadata / IDs).

## Reranker models

| Model | Context (query+doc) | Best for |
|-------|---------------------|----------|
| `rerank-2.5` | 32K | Best quality, instruction following |
| `rerank-2.5-lite` | 32K | Low latency |
| `rerank-2` | 16K | Previous-gen quality |
| `rerank-2-lite` | 8K | Previous-gen latency |

## Examples

### Python — official SDK

```python
import voyageai
vo = voyageai.Client()

reranked = vo.rerank(
    query="What is the capital of France?",
    documents=[
        "Paris is the capital and most populous city of France.",
        "Berlin is the capital of Germany.",
        "The Eiffel Tower is in Paris.",
    ],
    model="rerank-2.5",
    top_k=2,
)
for r in reranked.results:
    print(r.index, round(r.relevance_score, 3), r.document)
```

### Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.voyageai.com/v1/rerank",
    headers={"Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
             "Content-Type": "application/json"},
    json={
        "model": "rerank-2.5",
        "query": "What is the capital of France?",
        "documents": ["Paris is the capital of France.",
                      "Berlin is the capital of Germany."],
        "return_documents": True,
    },
)
resp.raise_for_status()
for item in resp.json()["data"]:
    print(item["index"], item["relevance_score"])
```

### JavaScript — fetch

```javascript
const resp = await fetch("https://api.voyageai.com/v1/rerank", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "rerank-2.5",
    query: "What is the capital of France?",
    documents: [
      "Paris is the capital of France.",
      "Berlin is the capital of Germany.",
    ],
    top_k: 1,
  }),
});
const data = await resp.json();
console.log(data.data[0]); // { index: 0, relevance_score: ... }
```

## Cost note

> **Warning:** Reranking bills the query **plus every document** as tokens. Reranking 100 long passages can cost more than the original embedding search. Cap your candidate count and prefer `rerank-2.5-lite` when latency/cost matter.

## Related

- [RAG with rerank recipe](../06-recipes/02-rag-with-rerank.md)
- [Rerank code example](../03-code-examples/05-rerank-example.md)
- [Evaluating retrieval](../05-production-patterns/04-evaluating-retrieval.md)
