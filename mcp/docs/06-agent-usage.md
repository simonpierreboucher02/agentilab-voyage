# 06 — Agent Usage

How an autonomous agent (Claude, Cursor, etc.) should use the Voyage MCP server to build retrieval and RAG: pick the right model, embed and store, retrieve and rerank, and cite its work.

---

## Core loop (RAG)

1. **Index** — chunk your corpus, embed each chunk with `voyage_embed` (`input_type: "document"`), and store the vectors in a vector store.
2. **Retrieve** — embed the user's query with `voyage_embed` (`input_type: "query"`), then nearest-neighbor search your store for candidates.
3. **Rerank** — pass the query + top candidates to `voyage_rerank` to reorder by `relevance_score` and keep only the best (`top_k`).
4. **Generate** — feed the reranked context to your LLM (e.g. Claude) for a grounded answer.
5. **Cite** — report the embedding model, rerank model, and `usage.total_tokens` consumed.

> The golden rule: **embed documents with `input_type: "document"`, queries with `input_type: "query"`.** Keep dimensions and the embedding model identical between indexing and querying.

---

## Decision flow

```mermaid
flowchart TD
    A[Task arrives] --> B{What kind of work?}
    B -- Semantic search / RAG over text --> C[voyage_embed]
    B -- Improve ranking of candidates --> D[voyage_rerank]
    B -- Long-document RAG (keep chunk context) --> E[voyage_contextualized_embed]
    B -- Search over text + images --> F[voyage_multimodal_embed]
    B -- New / uncommon endpoint --> G[voyage_request POST]
    C --> H{indexing or querying?}
    H -- Indexing --> I[input_type: document]
    H -- Querying --> J[input_type: query]
    I --> K[store vectors]
    J --> L[ANN search -> candidates]
    L --> D
    D --> M[top_k reranked context]
    M --> N[Send to LLM for grounded answer]
    N --> O{error?}
    O -- "auth/401" --> P[fix VOYAGE_API_KEY]
    O -- "429" --> Q[let server retries run / slow down]
    O -- No --> R[Cite models + tokens]
```

---

## Calling each tool

### `voyage_embed` — vectors for search/RAG

```json
{
  "name": "voyage_embed",
  "arguments": { "input": ["chunk 1", "chunk 2"], "model": "voyage-3.5", "input_type": "document" }
}
```

- **Batch** inputs into one array — far cheaper and faster than one call per item.
- Use `input_type: "document"` at index time, `input_type: "query"` at search time.
- Use `output_dimension` (e.g. `512`) and `output_dtype` (e.g. `int8`) to shrink storage at scale.
- Pick a domain model when relevant: `voyage-code-3`, `voyage-finance-2`, `voyage-law-2`.

### `voyage_rerank` — precision on top of retrieval

```json
{
  "name": "voyage_rerank",
  "arguments": { "query": "<user query>", "documents": ["cand 1", "cand 2", "cand 3"], "top_k": 3 }
}
```

Retrieve broadly (e.g. top 50 by vector similarity), then rerank to the top 3–5 you actually pass to the LLM. Results come back sorted by `relevance_score`.

### `voyage_contextualized_embed` — context-aware chunks

```json
{
  "name": "voyage_contextualized_embed",
  "arguments": { "inputs": [["chunk1", "chunk2", "chunk3"]], "input_type": "document" }
}
```

Group each document's chunks in one inner array so every chunk's vector reflects the whole document. Ideal for long reports where chunks reference earlier context.

### `voyage_multimodal_embed` — text + image search

```json
{
  "name": "voyage_multimodal_embed",
  "arguments": {
    "inputs": [ { "content": [ { "type": "text", "text": "a red bike" }, { "type": "image_url", "image_url": "https://example.com/bike.jpg" } ] } ],
    "input_type": "document"
  }
}
```

Embed images and text into one space, so a text query can retrieve images.

### `voyage_request` — anything else

```json
{ "name": "voyage_request", "arguments": { "method": "POST", "path": "/embeddings", "body": { "input": "hi", "model": "voyage-3.5" } } }
```

Default `method` is `GET`; set `POST` for Voyage's core endpoints.

---

## Example agent prompts

> "Embed these 20 FAQ entries with `voyage-3.5` and `input_type: document`, then store the vectors. When I ask a question, embed it with `input_type: query`, retrieve the closest entries, rerank them with `rerank-2.5`, and answer from the top 3."

> "Index this PDF's chunks with `voyage_contextualized_embed` so each chunk keeps its document context. Then answer questions by retrieving and reranking."

> "Build a multimodal index: embed each product (its title text + photo) with `voyage_multimodal_embed`, then let me search by text."

---

## Choosing a model

| Need | Pick |
|------|------|
| Default text embeddings | `voyage-3.5` (1024-dim) |
| Top-quality embeddings | `voyage-4-large` |
| Code retrieval | `voyage-code-3` |
| Finance / legal domains | `voyage-finance-2` / `voyage-law-2` |
| Reranking | `rerank-2.5` (or `rerank-2.5-lite` for cost) |
| Long-document chunks | `voyage-context-3` (via `voyage_contextualized_embed`) |
| Text + images | `voyage-multimodal-3` (via `voyage_multimodal_embed`) |

---

## Cost discipline

- **Batch embeddings** — pass an array to `voyage_embed` instead of one call per item.
- **Cache embeddings** — they're stable for a given input + model + dimension. Never re-embed unchanged text.
- **Shrink at scale** — use `output_dimension` and quantized `output_dtype` (`int8`/`binary`) to cut storage and search cost.
- **Rerank a shortlist** — rerank cost grows with the number and length of documents; rerank a focused candidate set, not the whole corpus.
- **Right-size the model** — `voyage-3.5` for routine retrieval; escalate to `voyage-4-large` only when quality demands it.

---

## Citing work

When the agent reports a retrieval answer, it should cite:

- The **embedding model** (e.g. `voyage-3.5`) and **rerank model** (e.g. `rerank-2.5`) used.
- The **usage tokens** (`total_tokens`) consumed.

Example citation: *"Retrieved with `voyage-3.5`, reranked with `rerank-2.5` (98 total tokens)."*

This makes runs auditable and cost-attributable.

---

## Anti-patterns

| Don't | Do |
|-------|----|
| Use `input_type: "query"` for both index and query | Document at index, query at search |
| Mix vectors from different models/dimensions in one index | Keep model + dimension identical |
| Embed one item per call | Batch inputs into one array |
| Skip reranking and dump top-50 into the LLM | Rerank to the best `top_k` |
| Re-embed unchanged text | Cache embeddings |
| Print the API key | Never expose it; the server redacts, you should too |

See [Tools Reference](03-tools-reference.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm model availability with <https://docs.voyageai.com>.
