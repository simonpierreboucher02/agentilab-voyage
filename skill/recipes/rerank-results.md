# Recipe — Rerank Results

## Goal

Improve retrieval precision by reranking vector-search candidates with `voyage_rerank` before sending them to an LLM.

## When

Any RAG or search flow where vector similarity returns a broad candidate set but you need the *truly* relevant few — i.e. almost always.

## Steps

1. Retrieve a broad candidate set (e.g. top-50) via embedding-based vector search.
2. Pass the query + candidate texts to `voyage_rerank` (`rerank-2.5`).
3. Keep `top_k` (e.g. 5); results come back sorted by `relevance_score`.
4. Forward only those to the LLM as context.
5. Cite the rerank model and tokens.

## Example

```json
{
  "name": "voyage_rerank",
  "arguments": {
    "query": "Which model is best for source code?",
    "documents": [
      "voyage-3.5 is a general-purpose embedding model.",
      "voyage-code-3 is optimized for source-code retrieval.",
      "rerank-2.5 reorders documents by relevance.",
      "voyage-multimodal-3 embeds text and images."
    ],
    "model": "rerank-2.5",
    "top_k": 2,
    "return_documents": true
  }
}
```

## Output (sorted by relevance)

```json
{
  "object": "list",
  "model": "rerank-2.5",
  "data": [
    { "index": 1, "relevance_score": 0.91, "document": "voyage-code-3 is optimized for source-code retrieval." },
    { "index": 2, "relevance_score": 0.44, "document": "rerank-2.5 reorders documents by relevance." }
  ],
  "usage": { "total_tokens": 48 }
}
```

`index` maps back to the original `documents` array — use it to look up metadata.

## Two-stage pattern

```text
voyage_embed (query)  -> ANN search -> top 50 candidates   (recall)
voyage_rerank          -> top_k = 5 by relevance_score      (precision)
LLM                    -> grounded answer from the 5
```

## Cite

Report: *"Reranked with `rerank-2.5` (48 total tokens), kept top 2."*

## Edge cases

- **Reranking the whole corpus** → expensive; rerank only the vector-search shortlist.
- **No `top_k`** → returns all documents reordered; set `top_k` to bound the context.
- **Cost-sensitive** → use `rerank-2.5-lite`.
- **`429`** → server retries with backoff; slow down if it persists.

See [reference/parameters.md](../reference/parameters.md) and [recipes/semantic-search.md](semantic-search.md).
