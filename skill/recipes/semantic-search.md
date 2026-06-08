# Recipe — Semantic Search

## Goal

Build a semantic search index with Voyage embeddings and answer queries by similarity, then cite the result.

## When

Any "find the most relevant passages" task: search, FAQ matching, deduplication, clustering, RAG retrieval.

## Steps

1. Choose the embedding model — default `voyage-3.5` (or `voyage-code-3` for code, `voyage-4-large` for quality).
2. **Index:** embed the corpus with `voyage_embed` and `input_type: "document"`, batched; store vectors + metadata.
3. **Query:** embed the search string with `voyage_embed` and `input_type: "query"` — same model + dimension.
4. Nearest-neighbor search your store; return the closest items.
5. Cite the model and usage tokens.

## Example — index (batch documents)

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": [
      "Voyage builds embedding and reranking models for retrieval.",
      "voyage-3.5 returns 1024-dimensional vectors by default.",
      "rerank-2.5 reorders candidates by relevance."
    ],
    "model": "voyage-3.5",
    "input_type": "document"
  }
}
```

## Example — query

```json
{
  "name": "voyage_embed",
  "arguments": { "input": "How big are voyage-3.5 vectors?", "model": "voyage-3.5", "input_type": "query" }
}
```

## Output (shape)

```json
{
  "object": "list",
  "model": "voyage-3.5",
  "data": [ { "object": "embedding", "index": 0, "embedding": [0.01, -0.02, "...1024 dims..."] } ],
  "usage": { "total_tokens": 8 }
}
```

## Rank in your app

```python
import numpy as np
def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))
scores = [cosine(qvec, d) for d in doc_vecs]
best = int(np.argmax(scores))   # -> the "1024-dimensional" chunk
```

## Cite

Report: *"Searched with `voyage-3.5` (8 query tokens)."*

## Edge cases

- **Mismatched `input_type`** → use `document` at index, `query` at search. Mixing hurts recall.
- **Different model/dimension across stages** → similarity is meaningless; re-embed consistently.
- **Large corpus** → reduce `output_dimension` and use `output_dtype: "int8"` to cut storage.
- **`401`** → fix `VOYAGE_API_KEY`; don't retry blindly.

See [reference/parameters.md](../reference/parameters.md) and [recipes/rerank-results.md](rerank-results.md).
