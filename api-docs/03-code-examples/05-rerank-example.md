# Rerank Example

> A complete two-stage retrieval example: embed + vector search to get candidates, then `rerank-2.5` to reorder them precisely.

## Why two stages?

| Stage | Model | Speed | Precision |
|-------|-------|-------|-----------|
| 1. Retrieve | embeddings (bi-encoder) | Fast | Approximate |
| 2. Rerank | `rerank-2.5` (cross-encoder) | Slower | High |

Vector search narrows millions of docs to ~100 candidates cheaply; the reranker reads the query with each candidate to pick the true best few.

## Full pipeline (Python, official SDK)

```python
import numpy as np
import voyageai

vo = voyageai.Client()

corpus = [
    "Paris is the capital and most populous city of France.",
    "Berlin is the capital of Germany.",
    "The Eiffel Tower, located in Paris, was completed in 1889.",
    "France is a country in Western Europe.",
    "The Louvre in Paris is the world's most-visited museum.",
    "Madrid is the capital of Spain.",
]

# --- Index once ---
doc_vecs = np.array(
    vo.embed(corpus, model="voyage-3.5", input_type="document").embeddings
)

def search(query: str, k_retrieve: int = 4, k_final: int = 2):
    # Stage 1: vector retrieval
    q = np.array(vo.embed([query], model="voyage-3.5", input_type="query").embeddings[0])
    scores = doc_vecs @ q
    top_idx = np.argsort(scores)[::-1][:k_retrieve]
    candidates = [corpus[i] for i in top_idx]

    # Stage 2: rerank
    reranked = vo.rerank(query=query, documents=candidates,
                         model="rerank-2.5", top_k=k_final)

    # Map reranked indices back to original corpus indices
    results = []
    for r in reranked.results:
        results.append({
            "corpus_index": int(top_idx[r.index]),
            "text": candidates[r.index],
            "score": r.relevance_score,
        })
    return results

for hit in search("What is the capital of France?"):
    print(round(hit["score"], 3), hit["text"])
```

Output (relevance-ordered):

```
0.97 Paris is the capital and most populous city of France.
0.62 The Eiffel Tower, located in Paris, was completed in 1889.
```

## Rerank only (no vector store)

If you already have a small candidate set, skip stage 1:

```python
import voyageai
vo = voyageai.Client()

reranked = vo.rerank(
    query="best practices for API key security",
    documents=[
        "Store keys in environment variables, never in code.",
        "Cats are popular pets worldwide.",
        "Rotate API keys regularly and revoke leaked ones.",
    ],
    model="rerank-2.5",
    return_documents=True,
)
for r in reranked.results:
    print(round(r.relevance_score, 3), r.document)
```

## JavaScript (fetch)

```javascript
async function rerank(query, documents) {
  const r = await fetch("https://api.voyageai.com/v1/rerank", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "rerank-2.5",
      query,
      documents,
      return_documents: true,
    }),
  });
  if (!r.ok) throw new Error(await r.text());
  return (await r.json()).data; // sorted by relevance_score desc
}

const hits = await rerank("capital of France", [
  "Paris is the capital of France.",
  "Berlin is the capital of Germany.",
]);
console.log(hits[0].relevance_score, hits[0].document);
```

## Tuning tips

| Goal | Adjust |
|------|--------|
| Higher precision | Retrieve more candidates (e.g. 100) before reranking |
| Lower latency/cost | Use `rerank-2.5-lite`, fewer candidates |
| Shorter prompt to LLM | Lower `top_k` |

> **Warning:** Reranking bills query + all candidate tokens. Don't rerank thousands of long documents — cap candidates at ~50–100.

## Related

- [Rerank API](../02-api-reference/02-rerank.md)
- [RAG with rerank recipe](../06-recipes/02-rag-with-rerank.md)
