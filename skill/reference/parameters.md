# Reference — Parameters

The parameters that shape Voyage calls: `input_type`, `output_dimension`, `output_dtype`, rerank options, and multimodal content parts.

---

## `input_type` (embeddings) — the critical one

Accepted on `voyage_embed`, `voyage_contextualized_embed`, and `voyage_multimodal_embed`. Values: `"query"`, `"document"`, or omitted.

When set, Voyage prepends a task-specific instruction before vectorizing, improving retrieval.

| Stage | Value |
|-------|-------|
| Indexing the corpus | `"document"` |
| Embedding a search string | `"query"` |
| Symmetric similarity (e.g. dedup) | omit (`None`) on both sides |

> **Match `input_type` across indexing and querying.** Embed documents with `"document"` and queries with `"query"`. Mismatching — or using `"query"` for both — quietly degrades retrieval. This is the #1 quality bug.

---

## `output_dimension` (Matryoshka)

Vector size: `256`, `512`, `1024` (default for most models), `2048`.

- Smaller → less storage, faster search, slightly lower quality.
- Larger → best quality, more storage.
- **Use the same value for index and query**, or similarity is meaningless.

```json
{ "input": "chunk", "model": "voyage-3-large", "output_dimension": 256 }
```

> Live-verified: `voyage-3-large` with `output_dimension: 256` returns 256-dim vectors.

---

## `output_dtype` (quantization)

Vector precision: `float` (default), `int8`, `uint8`, `binary`, `ubinary`.

- `int8`/`uint8` → ~4× smaller than float.
- `binary`/`ubinary` → far smaller; fastest search; lowest precision.
- Supported on a subset of models — confirm before relying on it.

```json
{ "input": "chunk", "model": "voyage-3.5", "output_dtype": "int8" }
```

---

## `truncation`

On `voyage_embed` and `voyage_rerank`. When true, inputs longer than the model's context window are truncated instead of erroring. Leave default to catch oversized inputs.

---

## Rerank parameters (`voyage_rerank`)

| Param | Type | Description |
|-------|------|-------------|
| `query` | string | The search query (required) |
| `documents` | string[] | Candidates to score (required) |
| `model` | string | Default `rerank-2.5` |
| `top_k` | number | Return only the top K (omit to return all, reordered) |
| `return_documents` | boolean | Include document text in each result |
| `truncation` | boolean | Truncate over-long documents |

Results come back **sorted by `relevance_score`**; `index` maps to the original `documents` order.

---

## Multimodal content parts (`voyage_multimodal_embed`)

`inputs` is a list of `{ content: [parts] }`. Each part is one of:

| Part | Shape |
|------|-------|
| Text | `{ "type": "text", "text": "..." }` |
| Image (URL) | `{ "type": "image_url", "image_url": "https://..." }` |
| Image (base64) | `{ "type": "image_base64", "image_base64": "data:image/png;base64,..." }` |

Interleave text and images in one `content` array to embed them jointly.

---

## Contextualized input shape (`voyage_contextualized_embed`)

`inputs` is an **array of arrays of strings**: a list of documents, each a list of ordered chunks. Chunks within a document share context.

```json
{ "inputs": [["docA chunk1", "docA chunk2"], ["docB chunk1"]], "input_type": "document" }
```

---

## Recommended defaults

| Param | Default to |
|-------|-----------|
| `model` (embed) | `voyage-3.5` |
| `model` (rerank) | `rerank-2.5` |
| `input_type` | `"document"` at index, `"query"` at search |
| `output_dimension` | `1024` (reduce for large indexes) |
| `output_dtype` | `float` (quantize for scale) |

See [models.md](models.md) and [best-practices.md](best-practices.md).

> Verification needed: confirm parameter names and supported values with <https://docs.voyageai.com>.
