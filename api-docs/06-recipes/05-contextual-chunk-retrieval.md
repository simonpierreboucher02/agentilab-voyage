# Recipe: Contextual Chunk Retrieval

> Use `voyage-context-3` to embed document chunks with awareness of their neighbors, then retrieve them — better accuracy on long documents.

## The problem

Standard chunking strips context. A chunk reading *"It rose 12% in Q3"* doesn't say what "it" is. Contextualized embeddings encode each chunk together with its sibling chunks, so the vector "knows" the surrounding document — no manual context-stuffing.

## Step 1 — Chunk each document

```python
def chunk_words(text, size=400, overlap=60):
    words = text.split()
    step = size - overlap
    return [" ".join(words[i:i+size]) for i in range(0, len(words), step)]

documents = {
    "report_q3": chunk_words(open("report_q3.txt").read()),
    "handbook":  chunk_words(open("handbook.txt").read()),
}
```

## Step 2 — Contextualized embedding

Pass each document as an inner list of its chunks; chunks in the same list share context.

```python
import voyageai
vo = voyageai.Client()

doc_ids = list(documents.keys())
inputs  = [documents[d] for d in doc_ids]

res = vo.contextualized_embed(
    inputs=inputs,
    model="voyage-context-3",
    input_type="document",
)

# Flatten into a searchable index with provenance
index = []   # (doc_id, chunk_idx, text, vector)
for d_i, doc in enumerate(res.results):
    for c_i, vec in enumerate(doc.embeddings):
        index.append((doc_ids[d_i], c_i, inputs[d_i][c_i], vec))
```

## Step 3 — Retrieve

Embed the query as a single one-chunk "document" with `input_type="query"`:

```python
import numpy as np

def retrieve(query, k=5):
    q = np.array(
        vo.contextualized_embed(inputs=[[query]], model="voyage-context-3",
                                input_type="query").results[0].embeddings[0]
    )
    scored = sorted(index, key=lambda row: float(np.dot(q, row[3])), reverse=True)
    return [(doc_id, ci, text) for (doc_id, ci, text, _v) in scored[:k]]

for doc_id, ci, text in retrieve("how did revenue change in Q3?"):
    print(f"{doc_id}#{ci}: {text[:80]}...")
```

## Step 4 — (Optional) rerank + generate

Feed retrieved chunks to `rerank-2.5`, then to Claude — same as the [RAG with rerank recipe](02-rag-with-rerank.md).

## When this beats plain embeddings

| Use contextualized | Use plain `/embeddings` |
|--------------------|--------------------------|
| Long, structured docs split into many chunks | Short standalone records |
| Chunks reference earlier text ("it", "this") | Each text self-contained |
| Retrieval accuracy is critical | Simplicity/cost dominates |

## Limits

| Limit | Value |
|-------|-------|
| Max documents (inputs) | 1,000 |
| Max total chunks | 16,000 |
| Max total tokens | 120,000 |

Batch large corpora across multiple requests to stay under these caps.

## Related

- [Contextualized embeddings API](../02-api-reference/03-contextualized-embeddings.md)
- [Chunking strategies](../05-production-patterns/03-chunking-strategies.md)
- [RAG with rerank recipe](02-rag-with-rerank.md)
