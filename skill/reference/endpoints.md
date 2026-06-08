# Reference — Endpoints (the 5 tools)

The Voyage MCP server exposes 5 tools, each mapping to a Voyage REST endpoint under `https://api.voyageai.com/v1`. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

| Tool | Args | Endpoint | Use |
|------|------|----------|-----|
| `voyage_embed` | `input`, `model?`, `input_type?`, `output_dimension?`, `output_dtype?`, `truncation?` | `POST /embeddings` | Text embeddings (primary) |
| `voyage_rerank` | `query`, `documents`, `model?`, `top_k?`, `return_documents?`, `truncation?` | `POST /rerank` | Reorder documents by relevance |
| `voyage_contextualized_embed` | `inputs`, `model?`, `input_type?`, `output_dimension?`, `output_dtype?` | `POST /contextualizedembeddings` | Contextualized chunk embeddings |
| `voyage_multimodal_embed` | `inputs`, `model?`, `input_type?` | `POST /multimodalembeddings` | Text + image embeddings |
| `voyage_request` | `method?`, `path`, `body?` | any endpoint | Generic escape hatch |

---

## `voyage_embed`

The workhorse. `input` is a string or string[]. Set `input_type: "document"` for corpus, `"query"` for searches. Tune `output_dimension` (`256`/`512`/`1024`/`2048`) and `output_dtype` (`float`/`int8`/`uint8`/`binary`/`ubinary`). Returns `data[].embedding`, one per input, plus `usage.total_tokens`.

## `voyage_rerank`

Reorder `documents` by relevance to `query`. Returns `data[]` sorted by `relevance_score` (descending), each with `index` (position in the input list) and optionally `document` (when `return_documents` is true). Use `top_k` to keep only the best.

## `voyage_contextualized_embed`

`inputs` is an **array of arrays of strings** — a list of documents, each a list of chunks. Chunks within a document share context. Returns per-document, per-chunk embeddings. Default model `voyage-context-3`.

## `voyage_multimodal_embed`

`inputs` is a list of `{ content: [parts] }`, where a part is `{type:"text",text}`, `{type:"image_url",image_url}`, or `{type:"image_base64",image_base64}`. Returns one vector per input in a shared text+image space. Default model `voyage-multimodal-3`.

## `voyage_request` (generic)

Call any endpoint not covered above. **Default `method` is `GET`** — set `method: "POST"` for Voyage's core endpoints.

```json
{ "name": "voyage_request", "arguments": { "method": "POST", "path": "/embeddings", "body": { "input": "hi", "model": "voyage-3.5", "input_type": "document" } } }
```

---

## Auth & robustness

All tools send `Authorization: Bearer $VOYAGE_API_KEY`, apply `VOYAGE_TIMEOUT_MS`, retry `429`/`5xx`/timeout/network up to `VOYAGE_MAX_RETRIES`, and redact the `pa-` key from all output.

## Pointer to API docs

For authoritative request/response shapes and new endpoints, see the official API docs.

> Verification needed: confirm endpoint paths and fields with <https://docs.voyageai.com>.
