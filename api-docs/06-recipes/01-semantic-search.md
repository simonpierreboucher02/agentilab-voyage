# Recipe: Semantic Search

> Build a working semantic search index from scratch with Voyage embeddings — index documents, search by meaning, return ranked results.

## Goal

Given a corpus of texts, find the most semantically relevant ones for a natural-language query — no keywords required.

## Step 1 — Embed the corpus (index)

```python
import numpy as np
import voyageai

vo = voyageai.Client()

corpus = [
    "Voyage AI builds state-of-the-art embedding models.",
    "Claude is Anthropic's family of large language models.",
    "Paris is the capital and largest city of France.",
    "The Eiffel Tower was completed in 1889.",
    "Embeddings turn text into vectors for similarity search.",
]

doc_vecs = np.array(
    vo.embed(corpus, model="voyage-3.5", input_type="document").embeddings
)
print(doc_vecs.shape)  # (5, 1024)
```

## Step 2 — Search

```python
def search(query, k=3):
    q = np.array(vo.embed([query], model="voyage-3.5", input_type="query").embeddings[0])
    scores = doc_vecs @ q                 # normalized -> dot == cosine
    order = np.argsort(scores)[::-1][:k]
    return [(corpus[i], float(scores[i])) for i in order]

for text, score in search("how do I represent text for search?"):
    print(round(score, 3), text)
```

Output:

```
0.71 Embeddings turn text into vectors for similarity search.
0.55 Voyage AI builds state-of-the-art embedding models.
0.31 Claude is Anthropic's family of large language models.
```

## Step 3 — Persist (optional)

For more than a few thousand docs, store vectors in a vector DB instead of memory:

```python
import json
with open("index.json", "w") as f:
    json.dump({"corpus": corpus, "vectors": doc_vecs.tolist()}, f)
```

See [Vector databases](../04-integrations/02-vector-databases.md) for pgvector / Qdrant / Pinecone.

## Step 4 — Add reranking for precision

```python
def search_reranked(query, k_retrieve=10, k_final=3):
    q = np.array(vo.embed([query], model="voyage-3.5", input_type="query").embeddings[0])
    order = np.argsort(doc_vecs @ q)[::-1][:k_retrieve]
    cand = [corpus[i] for i in order]
    rr = vo.rerank(query=query, documents=cand, model="rerank-2.5", top_k=k_final)
    return [(cand[r.index], r.relevance_score) for r in rr.results]
```

## JavaScript version

```javascript
async function embed(input, input_type) {
  const r = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "voyage-3.5", input, input_type }),
  });
  return (await r.json()).data.map((d) => d.embedding);
}

const corpus = ["Voyage builds embeddings.", "Paris is in France."];
const docVecs = await embed(corpus, "document");
const [q] = await embed("who makes embeddings?", "query");
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const scores = docVecs.map((v) => dot(v, q));
console.log(corpus[scores.indexOf(Math.max(...scores))]);
```

## Tips

| Tip | Why |
|-----|-----|
| `document` to index, `query` to search | Asymmetric retrieval boost |
| Cache `doc_vecs` | Re-embed only on change |
| Add `rerank-2.5` | Big precision win on top-k |
| Lower dim / int8 at scale | Cheaper storage, faster search |

## Related

- [Embeddings concepts](../00-overview/05-embeddings-concepts.md)
- [RAG with rerank recipe](02-rag-with-rerank.md)
- [Vector databases](../04-integrations/02-vector-databases.md)
