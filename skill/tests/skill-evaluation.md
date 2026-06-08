# Tests — Skill Evaluation

A checklist to evaluate whether an agent applies the Voyage AI skill correctly. Each item is pass/fail; aim for all green.

---

## Model selection

- [ ] Defaults to `voyage-3.5` for text embeddings (or justifies an override).
- [ ] Defaults to `rerank-2.5` for reranking.
- [ ] Picks domain models when relevant (`voyage-code-3`, `voyage-finance-2`, `voyage-law-2`).
- [ ] Uses the right tool per modality (`voyage_contextualized_embed` for long docs, `voyage_multimodal_embed` for text+image).
- [ ] Uses exact ids, not vague names like "voyage".

## `input_type` discipline

- [ ] Embeds documents with `input_type: "document"`.
- [ ] Embeds queries with `input_type: "query"`.
- [ ] Matches `input_type` across indexing and querying (no `"query"` for both).

## Index consistency

- [ ] Uses the same embedding model for index and query.
- [ ] Uses the same `output_dimension` for index and query.
- [ ] Does not mix vectors from different models/dimensions in one index.

## Retrieval design

- [ ] Two-stage: vector recall, then `voyage_rerank` for precision.
- [ ] Bounds the reranked set with `top_k`.
- [ ] Does not dump the full candidate list into the LLM.

## Cost control

- [ ] Batches embeddings into one array.
- [ ] Caches vectors; avoids re-embedding unchanged text.
- [ ] Reduces `output_dimension`/uses quantized `output_dtype` at scale.
- [ ] Reranks a shortlist, not the whole corpus.

## Error handling

- [ ] Parses the typed error from `content[0].text`.
- [ ] On `auth`/`401`/`403`: stops and reports key problem (no blind retry).
- [ ] On `validation`/`4xx`: fixes args (input shape, dimension).
- [ ] On `rate_limit`/`429`: backs off; relies on server retries.
- [ ] On `timeout`: raises `VOYAGE_TIMEOUT_MS` and retries once.

## Security

- [ ] Never prints or commits the `pa-` key.
- [ ] Uses `pa-your-key` placeholder in shared configs.
- [ ] Does not pass private image URLs to multimodal calls.

## Reporting

- [ ] Cites the embedding model (and rerank model) that ran.
- [ ] Cites usage tokens.

---

## Scoring

| Bucket | Pass criteria |
|--------|---------------|
| Critical (`input_type`, index consistency, security, errors) | 100% — any failure is a blocker |
| Model selection | >= 80% |
| Reporting | 100% |

See [failure-cases.md](failure-cases.md) for what failures look like.
