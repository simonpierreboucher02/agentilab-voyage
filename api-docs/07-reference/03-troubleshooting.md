# Troubleshooting

> Common Voyage API problems and how to fix them, organized by symptom.

## 401 Unauthorized

```json
{ "detail": "Provided API key is invalid." }
```

| Cause | Fix |
|-------|-----|
| Key missing/not exported | `export VOYAGE_API_KEY="pa-..."`; verify with `echo "${VOYAGE_API_KEY:0:3}"` |
| Wrong header | Must be `Authorization: Bearer pa-...` |
| Revoked/rotated key | Create a new key in the dashboard |
| Typo / extra whitespace | Re-copy the key |

## 400 / 422 Validation error

```json
{ "detail": [ { "msg": "field required", "loc": ["body", "model"] } ] }
```

Read `detail[].loc` to find the offending field.

| Symptom | Fix |
|---------|-----|
| `model` required | Add a valid `model` |
| `input` required | Add `input` (or `inputs` for contextualized/multimodal) |
| Invalid `output_dimension` | Use 256/512/1024/2048 on a Matryoshka model |
| Invalid `output_dtype` | Use float/int8/uint8/binary/ubinary |
| Input too long | Set `truncation:true` or chunk the text |
| Too many inputs / token cap | Reduce batch size (≤1,000, ~128 typical) |

## 429 Too Many Requests

| Cause | Fix |
|-------|-----|
| Rate limit (RPM/TPM) | Back off exponentially; reduce concurrency |
| Free quota exhausted | Add a payment method in the dashboard |
| Bursty parallelism | Lower worker count (2–4) |

See [Errors & rate limits](../02-api-reference/08-errors-and-rate-limits.md).

## Dimension mismatch in vector DB

> Inserts fail or search returns garbage.

| Cause | Fix |
|-------|-----|
| DB dim ≠ `output_dimension` | Set the collection/table dimension to match (default 1024) |
| Mixed dimensions across rows | Re-embed with one consistent `output_dimension` |

## Poor search quality

| Likely cause | Fix |
|--------------|-----|
| Wrong/missing `input_type` | `document` to index, `query` to search |
| Mismatched model between index & query | Use the same model everywhere |
| Chunks too large/small | Tune chunk size (~512 tokens); try `voyage-context-3` |
| No reranking | Add `rerank-2.5` after retrieval |
| Over-aggressive quantization | Use float/int8 instead of binary, or rerank after binary recall |
| Domain mismatch | Use `voyage-code-3` / `-finance-2` / `-law-2` |

Measure with the [evaluation harness](../05-production-patterns/04-evaluating-retrieval.md).

## Binary embeddings look wrong

> Values are bytes, not 0/1, and cosine gives odd results.

`binary`/`ubinary` are **bit-packed** (a 1024-dim binary vector = 128 bytes). Compare with **Hamming distance**, not cosine. See [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md).

## Reranker results aren't sorted as expected

The `data` array **is** sorted by `relevance_score` descending. Each item's `index` points into your **original** `documents` list — don't assume positional order. Map via `index`.

## Multimodal request fails

| Cause | Fix |
|-------|-----|
| Image too large | ≤16M pixels, ≤20 MB; resize first |
| Wrong content shape | Use `inputs:[{content:[{type:"text"|"image_url"|"image_base64", ...}]}]` |
| Bad base64 | Use a full data URI: `data:image/png;base64,...` |

## Truncation surprised me

With `truncation:true` (default), text past the context limit is silently dropped. For long docs, **chunk** instead of relying on truncation. Set `truncation:false` to fail loudly.

## SDK vs REST confusion

The `voyageai` SDK uses snake-case methods (`vo.embed`, `vo.rerank`, `vo.contextualized_embed`, `vo.multimodal_embed`) and returns objects with `.embeddings` / `.results`. The REST API returns the JSON envelopes documented in [All endpoints](../02-api-reference/09-all-endpoints.md).

## Related

- [Errors & rate limits](../02-api-reference/08-errors-and-rate-limits.md)
- [FAQ](02-faq.md)
