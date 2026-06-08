# Example — Reranking Candidates

Use `voyage_rerank` to reorder a set of candidate documents by their relevance to a query. It is the **precision layer** on top of vector retrieval: vector search casts a wide net; reranking picks the truly relevant few.

---

## Goal

Given a query and a list of candidate passages, return them sorted by relevance and keep only the best.

## Call

```json
{
  "name": "voyage_rerank",
  "arguments": {
    "query": "Which model is best for source code?",
    "documents": [
      "voyage-3.5 is a general-purpose embedding model.",
      "voyage-code-3 is optimized for source-code retrieval.",
      "rerank-2.5 reorders documents by relevance to a query.",
      "voyage-multimodal-3 embeds text and images together."
    ],
    "model": "rerank-2.5",
    "top_k": 2,
    "return_documents": true
  }
}
```

## Output

Results are **sorted by `relevance_score`** (descending). `index` maps back to the original `documents` array.

```json
{
  "object": "list",
  "model": "rerank-2.5",
  "data": [
    { "index": 1, "relevance_score": 0.91, "document": "voyage-code-3 is optimized for source-code retrieval." },
    { "index": 2, "relevance_score": 0.44, "document": "rerank-2.5 reorders documents by relevance to a query." }
  ],
  "usage": { "total_tokens": 48 }
}
```

The code passage (original `index 1`) ranks first. `document` is included because `return_documents` is true.

> Live-verified: `rerank-2.5` returns documents sorted by descending `relevance_score`.

---

## Two-stage retrieval pattern

```text
1. voyage_embed  -> embed the query (input_type: "query")
2. vector store  -> nearest-neighbor search -> top 50 candidates
3. voyage_rerank -> rerank those 50 by relevance -> keep top_k (e.g. 5)
4. LLM           -> answer using the reranked top 5 as context
```

This combines the **recall** of vector search with the **precision** of a cross-encoder reranker, while keeping the LLM context small and on-topic.

---

## Cost-aware variant

For high volume, use the lighter reranker:

```json
{
  "name": "voyage_rerank",
  "arguments": {
    "query": "<user query>",
    "documents": ["<cand 1>", "<cand 2>", "<cand 3>"],
    "model": "rerank-2.5-lite",
    "top_k": 3
  }
}
```

Omit `return_documents` (you already have the texts by `index`) to keep responses small.

---

## Tips

- **Rerank a shortlist, not the corpus.** Reranking cost scales with the number and length of `documents`; feed it a focused candidate set from vector search.
- **Use `top_k`** to bound how many results come back and how many you forward to the LLM.
- **Map by `index`** — the result `index` is the position in your original `documents`; use it to look up metadata.
- **Combine with embeddings** — rerank shines as a second stage after embedding-based retrieval, not as a replacement for it.

See [Tools Reference](../docs/03-tools-reference.md) and the [RAG pipeline example](rag-pipeline-example.md).
