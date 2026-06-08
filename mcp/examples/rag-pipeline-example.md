# Example — End-to-End RAG Pipeline

A complete retrieval-augmented generation flow using the Voyage MCP server: **chunk → embed → store → retrieve → rerank → generate**. Voyage builds the embedding and reranking models Anthropic recommends for exactly this.

---

## The pipeline at a glance

```mermaid
flowchart LR
    A[Documents] --> B[Chunk]
    B --> C[voyage_embed<br/>input_type: document]
    C --> D[(Vector store)]
    E[User query] --> F[voyage_embed<br/>input_type: query]
    F --> G[ANN search in store]
    D --> G
    G --> H[Top-N candidates]
    H --> I[voyage_rerank<br/>top_k]
    I --> J[Best K passages]
    J --> K[LLM: grounded answer]
```

---

## Step 1 — chunk and embed the corpus (index)

Split documents into coherent passages, then embed them in **batches** with `input_type: "document"`.

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": [
      "Voyage AI builds embedding and reranking models for retrieval.",
      "voyage-3.5 returns 1024-dimensional vectors by default.",
      "rerank-2.5 reorders candidates by relevance to a query.",
      "voyage-context-3 embeds chunks with their document context."
    ],
    "model": "voyage-3.5",
    "input_type": "document"
  }
}
```

Store each returned `embedding` alongside its source text and metadata (id, title, URL) in your vector database (pgvector, Pinecone, Qdrant, FAISS, etc.).

> For long documents whose chunks reference earlier context, use `voyage_contextualized_embed` instead — see the [contextual chunks recipe](../../skill/recipes/contextual-chunks.md).

## Step 2 — embed the query (retrieve)

At query time, embed the user's question with `input_type: "query"` — **the same model and dimension** as indexing.

```json
{
  "name": "voyage_embed",
  "arguments": { "input": "How does Voyage improve ranking quality?", "model": "voyage-3.5", "input_type": "query" }
}
```

Run a nearest-neighbor search in your store with this vector to get the top-N candidates (e.g. N = 50).

## Step 3 — rerank the candidates

Pass the query plus the candidate texts to `voyage_rerank` and keep the best `top_k`.

```json
{
  "name": "voyage_rerank",
  "arguments": {
    "query": "How does Voyage improve ranking quality?",
    "documents": [
      "rerank-2.5 reorders candidates by relevance to a query.",
      "voyage-3.5 returns 1024-dimensional vectors by default.",
      "Voyage AI builds embedding and reranking models for retrieval."
    ],
    "model": "rerank-2.5",
    "top_k": 2,
    "return_documents": true
  }
}
```

**Output (sorted by relevance):**

```json
{
  "object": "list",
  "model": "rerank-2.5",
  "data": [
    { "index": 0, "relevance_score": 0.94, "document": "rerank-2.5 reorders candidates by relevance to a query." },
    { "index": 2, "relevance_score": 0.52, "document": "Voyage AI builds embedding and reranking models for retrieval." }
  ],
  "usage": { "total_tokens": 39 }
}
```

## Step 4 — generate the grounded answer

Feed the reranked passages to your LLM (e.g. Claude) as context:

```text
System: Answer ONLY from the provided context. Cite which passage you used.

Context:
[1] rerank-2.5 reorders candidates by relevance to a query.
[2] Voyage AI builds embedding and reranking models for retrieval.

Question: How does Voyage improve ranking quality?
```

The LLM answers from `[1]`/`[2]`, grounded and on-topic because reranking removed the noise.

---

## Minimal end-to-end pseudocode

```python
# index time
chunks = chunk(docs)
vecs = voyage_embed(input=chunks, model="voyage-3.5", input_type="document")
store.upsert(zip(ids, vecs, chunks))

# query time
qvec = voyage_embed(input=query, model="voyage-3.5", input_type="query")
candidates = store.search(qvec, top_n=50)             # recall
ranked = voyage_rerank(query=query,
                       documents=[c.text for c in candidates],
                       model="rerank-2.5", top_k=5)    # precision
context = [candidates[r["index"]].text for r in ranked["data"]]
answer = llm(prompt_with(context, query))             # grounded generation
```

---

## Best practices

- **`input_type` discipline:** `document` at index, `query` at search. Mismatches quietly hurt recall.
- **Stable index:** same embedding model + `output_dimension` everywhere; re-embed the whole corpus if you change either.
- **Two stages:** broad vector recall, then `voyage_rerank` for precision — don't dump 50 chunks into the LLM.
- **Batch + cache:** embed in arrays; never re-embed unchanged text.
- **Scale knobs:** reduce `output_dimension` and use quantized `output_dtype` (`int8`/`binary`) for big indexes.
- **Cite:** report the embedding model, rerank model, and total tokens.

See [Agent Usage](../docs/06-agent-usage.md), [embed example](embed-example.md), and [rerank example](rerank-example.md).
