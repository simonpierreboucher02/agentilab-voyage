# Recipe — Contextual Chunks

## Goal

Embed long-document chunks **with their surrounding context** using `voyage_contextualized_embed` (`voyage-context-3`), so each chunk's vector reflects the whole document — not just the isolated text.

## When

Long-document RAG where naive per-chunk embedding loses meaning: a chunk says "it rose 12%" without naming the subject, or "as described above" without the prior section. Contextualized embeddings keep chunks grounded in their document.

## Steps

1. Split each document into ordered chunks.
2. Group each document's chunks into one **inner array**; the outer `inputs` array is the list of documents.
3. Call `voyage_contextualized_embed` with `input_type: "document"`.
4. Store the per-chunk vectors (results preserve document → chunk structure).
5. Query and rerank as usual.

## Input shape (important)

`inputs` is an **array of arrays of strings**: a list of documents, each a list of its chunks.

```json
{
  "name": "voyage_contextualized_embed",
  "arguments": {
    "inputs": [
      [
        "Acme reported strong Q3 results.",
        "Revenue increased 12% year over year.",
        "Management raised full-year guidance."
      ],
      [
        "Beta Corp had a quiet quarter.",
        "Costs were flat versus last year."
      ]
    ],
    "model": "voyage-context-3",
    "input_type": "document"
  }
}
```

Each inner array's chunks share context, so the vector for "Revenue increased 12%..." carries that it's about **Acme's Q3**.

## Output (shape)

Results are grouped per document, then per chunk:

```json
{
  "object": "list",
  "model": "voyage-context-3",
  "data": [
    {
      "object": "list",
      "index": 0,
      "data": [
        { "object": "embedding", "index": 0, "embedding": [0.01, -0.02, "..."] },
        { "object": "embedding", "index": 1, "embedding": [0.03, 0.04, "..."] },
        { "object": "embedding", "index": 2, "embedding": [-0.01, 0.05, "..."] }
      ]
    },
    {
      "object": "list",
      "index": 1,
      "data": [
        { "object": "embedding", "index": 0, "embedding": [0.02, 0.01, "..."] },
        { "object": "embedding", "index": 1, "embedding": [-0.03, 0.02, "..."] }
      ]
    }
  ],
  "usage": { "total_tokens": 40 }
}
```

> Live-verified: `voyage-context-3` returns one embedding per chunk, grouped by document.

## Querying

Embed the query (also `voyage-context-3`, `input_type: "query"` — a single chunk in one document), search the flattened chunk vectors, then optionally `voyage_rerank` the top candidates.

## Cite

Report: *"Embedded chunks with `voyage-context-3` (40 total tokens)."*

## Edge cases

- **Flat `inputs`** → must be an array of arrays; a flat array of strings is a `422`. One inner array per document.
- **`input_type` mismatch** → `document` at index, `query` at search.
- **When plain chunks suffice** → for short, self-contained passages, `voyage_embed` is simpler and cheaper.

See [reference/models.md](../reference/models.md) and [recipes/semantic-search.md](semantic-search.md).
