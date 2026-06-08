# Reference — Best Practices

Operating principles for using Voyage AI well: model choice, `input_type` discipline, retrieval design, cost, and security.

---

## Model choice

- **Default to `voyage-3.5`** for text embeddings and `rerank-2.5` for reranking. Override with reason.
- **Match the model to the content.** `voyage-code-3` for code, `voyage-finance-2`/`voyage-law-2` for domains, `voyage-4-large` when quality matters most.
- **Pick the right tool for the modality.** `voyage-context-3` (long-doc chunks) via `voyage_contextualized_embed`; `voyage-multimodal-3` (text+image) via `voyage_multimodal_embed`.
- **Prefer current ids.** The catalog evolves; favor the `3.5`/`4`/`2.5` lines over legacy models.

## `input_type` discipline (most important)

- **Index with `"document"`, search with `"query"`.**
- **Match across stages** — never use `"query"` for both, and don't mix.
- This single rule is the biggest lever on retrieval quality.

## Index consistency

- **Same embedding model + `output_dimension`** for indexing and querying. Changing either invalidates similarity against existing vectors — re-embed the whole corpus.
- Don't mix vectors from different models or dimensions in one index.

## Retrieval design

- **Two stages:** broad vector recall (`voyage_embed` + ANN), then precision (`voyage_rerank` → `top_k`).
- **Don't dump the top-50 into the LLM** — rerank to a focused, on-topic set first.
- **Chunk thoughtfully** — embed coherent, self-contained passages; use contextualized embeddings for long, reference-heavy documents.

## Cost

- **Batch embeddings** into one array — never one call per item.
- **Cache** vectors; they're stable for a given input + model + dimension. Never re-embed unchanged text.
- **Shrink at scale** — reduce `output_dimension` (`512`/`256`) and use quantized `output_dtype` (`int8`/`binary`).
- **Rerank a shortlist** — cost scales with document count and length.
- **Use the Batch API** (via `voyage_request`) for large offline jobs — cheaper than synchronous calls.
- Remember: successful **retries still bill tokens**. New accounts include ~200M free tokens for testing.

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff (`VOYAGE_MAX_RETRIES`).
- Raise `VOYAGE_TIMEOUT_MS` for large embedding batches or big rerank sets.
- For uncommon endpoints, use `voyage_request` with `method: "POST"`.

## Security

- **Never expose the `pa-` key** in output, logs, configs, or screenshots. The server redacts it; you must too.
- Use a **per-app** key; keep secret-bearing config out of version control (`pa-your-key` in shared files).
- Rotate the key if it may have leaked.
- Avoid `LOG_LEVEL=debug` in shared environments.
- Don't pass private image URLs to multimodal calls.

## Reporting

- Cite the **embedding model** and **rerank model** used, plus **usage tokens** (`total_tokens`).
- Make runs auditable: log model ids and tokens per call.

---

## Do / Don't

| Do | Don't |
|----|-------|
| Default to `voyage-3.5` / `rerank-2.5` | Guess at stale ids |
| `input_type` document at index, query at search | Use `query` for both / mix them |
| Same model + dimension across stages | Mix models or dimensions in one index |
| Batch + cache embeddings | One call per item / re-embed unchanged text |
| Two-stage: retrieve then rerank | Dump top-50 into the LLM |
| Shrink dimension/dtype at scale | Store full-float 2048-dim for everything |
| Keep the key secret | Print or commit `pa-...` |

See [SKILL.md](../SKILL.md) and the recipes folder.
