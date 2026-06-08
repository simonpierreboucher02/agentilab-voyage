---
name: voyage
description: "Use the Voyage AI API for text embeddings, reranking, contextualized chunk embeddings, and multimodal (text+image) embeddings to power semantic search and RAG, via the voyage-mcp server."
---

# Voyage AI Skill

A playbook for using the Voyage MCP server well: pick the right embedding/rerank model, build retrieval and RAG pipelines reliably, keep `input_type` consistent, control cost, and handle errors. Use imperative voice; follow these steps exactly.

---

## 1. Name

`voyage` — skill for the Voyage AI MCP server (text embeddings, reranking, contextualized chunk embeddings, multimodal embeddings; one `pa-` key). Voyage builds the embedding/rerank models **recommended by Anthropic** for retrieval.

## 2. Purpose

Enable an agent to build **semantic search and RAG** through **one API key** (`pa-...`). Use this skill to choose models, embed and store content, retrieve and rerank, keep indexes consistent, and keep spend and errors under control.

## 3. When to use Voyage

Use Voyage when you need:

- **Text embeddings** — turn text into vectors for semantic search, clustering, classification, and RAG via `voyage_embed`.
- **Reranking** — reorder retrieved candidates by relevance via `voyage_rerank` (the precision layer on top of vector search).
- **Contextualized chunks** — embed long-document chunks with their context via `voyage_contextualized_embed`.
- **Multimodal embeddings** — embed text and images into one space via `voyage_multimodal_embed`.

## 4. When NOT to use Voyage

Skip Voyage and use another tool when:

- You need **text generation / chat** — Voyage does retrieval, not generation. Pair it with an LLM (e.g. Claude) for the answer.
- You need **OCR or document parsing** — extract text first, then embed it with Voyage.

## 5. Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `VOYAGE_API_KEY` | **Yes** | Key starting with `pa-`, from <https://dashboard.voyageai.com> |
| `VOYAGE_API_BASE_URL` | No | Override base URL (default `https://api.voyageai.com/v1`) |
| `VOYAGE_TIMEOUT_MS` | No | Per-request timeout (default `60000`) |
| `VOYAGE_MAX_RETRIES` | No | Retries on `429`/`5xx`/timeout/network (default `3`) |

Never put the real key in tracked files; use `pa-your-key`.

### Install (no git clone)

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/voyage.mjs -o voyage-mcp.mjs
VOYAGE_API_KEY=pa-your-key node voyage-mcp.mjs
```

Or: `curl -fsSL https://www.agentilab.ai/fetch/voyage/install.sh | bash`

## 6. Operations (5 tools)

| Tool | Use it to |
|------|-----------|
| `voyage_embed` | Embed text into vectors (primary tool for search/RAG) |
| `voyage_rerank` | Reorder candidate documents by relevance to a query |
| `voyage_contextualized_embed` | Embed long-document chunks with surrounding context |
| `voyage_multimodal_embed` | Embed interleaved text and images into one space |
| `voyage_request` | Call any other endpoint (set `method: "POST"`) |

## 7. Model selection

- **Default embeddings:** `voyage-3.5` (1024-dim). Override per call with `model`.
- **Quality:** `voyage-4-large`. **Code:** `voyage-code-3`. **Domains:** `voyage-finance-2`, `voyage-law-2`.
- **Rerank:** `rerank-2.5` (default), `rerank-2.5-lite` for cost.
- **Long docs:** `voyage-context-3` via `voyage_contextualized_embed`.
- **Text+image:** `voyage-multimodal-3` via `voyage_multimodal_embed`.

## 8. `input_type` discipline (CRITICAL)

- Embed **documents** (corpus) with `input_type: "document"`.
- Embed **queries** (search strings) with `input_type: "query"`.
- **Match them across indexing and querying.** Using `"query"` for both, or mismatching, quietly degrades retrieval — this is the #1 quality bug.
- Keep the **same model and `output_dimension`** for index and query, or similarity scores are meaningless.

## 9. RAG workflow

1. **Chunk** the corpus into coherent passages.
2. **Embed** chunks with `voyage_embed` (`input_type: "document"`), batched; store vectors + metadata.
3. **Query**: embed the question with `voyage_embed` (`input_type: "query"`), nearest-neighbor search for candidates.
4. **Rerank** candidates with `voyage_rerank`; keep `top_k`.
5. **Generate** the answer with an LLM using the reranked context.

## 10. Cost control (CRITICAL)

- **Batch** embeddings into one array — never one call per item.
- **Cache** vectors; they're stable for a given input + model + dimension.
- **Shrink at scale** — reduce `output_dimension` (`256`/`512`) and use quantized `output_dtype` (`int8`/`binary`).
- **Rerank a shortlist** — rerank cost scales with document count/length.
- **Right-size the model** — `voyage-3.5` for routine work; `voyage-4-large` only when quality demands.
- Remember: successful **retries still bill tokens**. New accounts include ~200M free tokens — use them to test.

## 11. Reliability

- Let the server **retry** `429`/`5xx`/timeout/network with backoff.
- Raise `VOYAGE_TIMEOUT_MS` for large batches or big rerank sets.
- Keep the index **consistent**: re-embed the whole corpus if you change model or `output_dimension`.
- For uncommon endpoints, use `voyage_request` with `method: "POST"`.

## 12. Error handling

Errors return `{ isError: true, content: [{ type: "text", text: <json> }] }`. Parse the JSON and read `error.type`.

| `error.type` / case | Reaction |
|---------------------|----------|
| `auth` (`401`/`403`) | Fix `VOYAGE_API_KEY`; do not retry blindly |
| `validation` (`400`/`422`) | Fix args (input shape, `output_dimension`) |
| `rate_limit` (`429`) | Back off; let server retries run |
| `timeout` | Raise `VOYAGE_TIMEOUT_MS`; retry once |
| `server` (`5xx`) / `network` | Retry later; server already backed off |

## 13. Security

- **Never expose the `pa-` key** in output, logs, or files. The server redacts it; you must too.
- Use a **per-app** key; rotate if it may have leaked.
- Use `pa-your-key` in shared configs; keep secret-bearing files out of version control.
- Don't pass private image URLs to multimodal calls.

## 14. Agent checklist

- [ ] Chose a model (default `voyage-3.5`; domain/quality model when justified).
- [ ] Used `input_type: "document"` at index, `"query"` at search.
- [ ] Kept model + `output_dimension` consistent across index/query.
- [ ] Batched embeddings; cached vectors.
- [ ] Added a `voyage_rerank` precision pass before the LLM.
- [ ] Handled `auth`/`validation`/`rate_limit`/`timeout` errors.
- [ ] Did not expose the key.
- [ ] Cited embedding + rerank model and usage tokens.

## 15. Example workflows

- **Semantic search:** [recipes/semantic-search.md](recipes/semantic-search.md)
- **Rerank results:** [recipes/rerank-results.md](recipes/rerank-results.md)
- **Multimodal search:** [recipes/multimodal-search.md](recipes/multimodal-search.md)
- **Contextual chunks:** [recipes/contextual-chunks.md](recipes/contextual-chunks.md)

## 16. Common mistakes

| Mistake | Fix |
|---------|-----|
| `input_type: "query"` for both index and query | Document at index, query at search |
| Mixing models/dimensions in one index | Keep model + dimension identical |
| One embedding call per item | Batch into one array |
| Skipping rerank, dumping top-50 into the LLM | Rerank to the best `top_k` |
| Re-embedding unchanged text | Cache vectors |
| Exposing the key | Never print `pa-...` |

## 17. Maintenance

- The catalog evolves; prefer current ids (`voyage-3.5`, `voyage-4-large`, `rerank-2.5`).
- Rotate the key if it may have leaked.
- Re-read [reference/best-practices.md](reference/best-practices.md) when behavior drifts.

> Verification needed: confirm current model ids and pricing with <https://docs.voyageai.com>.
