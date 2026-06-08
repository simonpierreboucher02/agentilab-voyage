# Example — Embeddings for Search & RAG

Use `voyage_embed` to turn text into vectors for semantic search, clustering, and retrieval-augmented generation (RAG).

---

## Goal

Embed a batch of document chunks, then embed a query and find the closest chunk.

## Step 1 — embed documents (batch in one call)

Pass an **array** to `input` to embed many strings in a single request — far cheaper and faster than one call per item. Use `input_type: "document"` for corpus content.

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": [
      "voyage-4-large is a top-tier general-purpose embedding model.",
      "voyage-code-3 is optimized for source-code retrieval.",
      "voyage-multimodal-3 embeds text and images together."
    ],
    "model": "voyage-3.5",
    "input_type": "document"
  }
}
```

**Output:**

```json
{
  "object": "list",
  "model": "voyage-3.5",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.0123, -0.0456, "...1024 dims..."] },
    { "object": "embedding", "index": 1, "embedding": [0.0210, 0.0099, "..."] },
    { "object": "embedding", "index": 2, "embedding": [-0.0071, 0.0333, "..."] }
  ],
  "usage": { "total_tokens": 33 }
}
```

- Each `data[]` entry corresponds to the input at the same `index`.
- `voyage-3.5` returns **1024-dimensional** vectors by default.

## Step 2 — embed the query

Use `input_type: "query"` for the search string — it **must differ** from the `"document"` type used at index time.

```json
{
  "name": "voyage_embed",
  "arguments": { "input": "Which model is best for code?", "model": "voyage-3.5", "input_type": "query" }
}
```

## Step 3 — rank by cosine similarity (in your app)

```python
import numpy as np

def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

# doc_vecs: the 3 embeddings from Step 1; q: the query embedding from Step 2
scores = [cosine(q, d) for d in doc_vecs]
best = int(np.argmax(scores))   # -> 1, the voyage-code-3 chunk
```

The code chunk (`index 1`) wins — feed it to your LLM as grounded context.

---

## Reduced dimensions & quantization (scale)

Shrink storage and speed up search with Matryoshka `output_dimension` and quantized `output_dtype`:

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": ["large corpus chunk ..."],
    "model": "voyage-3-large",
    "output_dimension": 256,
    "output_dtype": "int8"
  }
}
```

> Live-verified: `voyage-3-large` with `output_dimension: 256` returns 256-dim vectors.

---

## Domain & code embeddings

| Content | Model |
|---------|-------|
| General text | `voyage-3.5` (default), `voyage-4-large` (quality) |
| Source code | `voyage-code-3` |
| Finance | `voyage-finance-2` |
| Legal | `voyage-law-2` |

```json
{
  "name": "voyage_embed",
  "arguments": {
    "input": ["def add(a, b): return a + b", "function sum(a, b) { return a + b }"],
    "model": "voyage-code-3",
    "input_type": "document"
  }
}
```

---

## Tips

- **Batch** inputs into one array — minimizes calls and latency.
- **Match `input_type`** — `document` at index, `query` at search.
- **Keep model + dimensions consistent** — don't mix vectors from different models/dimensions in one index.
- **Chunk thoughtfully** — embed coherent, self-contained passages for the best retrieval.
- **Cache** embeddings — they're stable for a given input + model + dimension; never re-embed unchanged text.

See [Tools Reference](../docs/03-tools-reference.md) and [Agent Usage](../docs/06-agent-usage.md).
