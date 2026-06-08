# 08 — Troubleshooting

Symptom-by-symptom fixes for the Voyage MCP server.

---

## `401` Unauthorized

**Meaning.** Missing or invalid `VOYAGE_API_KEY`.

**Fixes:**

1. Confirm the env var is set in the MCP client's `env` block (or the launch environment).
2. Confirm the value is a valid key from <https://dashboard.voyageai.com> and starts with `pa-`.
3. Confirm the key has not been revoked. If unsure, create a fresh key.
4. Restart the MCP client so it picks up the new env.

---

## `404` Model or endpoint not found

**Meaning.** The model id is wrong/stale, or the `voyage_request` path doesn't exist.

**Fixes:**

1. Use a current model id — embeddings `voyage-3.5` (or `voyage-4-large`, `voyage-code-3`), rerank `rerank-2.5`, contextualized `voyage-context-3`, multimodal `voyage-multimodal-3`.
2. For `voyage_request`, double-check the `path` against <https://docs.voyageai.com> and that `method` is `POST` for core endpoints.
3. Confirm the right tool for the model — e.g. `voyage-multimodal-3` only works via `voyage_multimodal_embed`.

---

## `400` / `422` Validation error

**Meaning.** Bad arguments — e.g. empty `input`, a malformed `inputs` shape, an unsupported `output_dimension`, or wrong `content` parts.

**Fixes:**

1. For `voyage_embed`, provide a non-empty `input` (string or string[]).
2. For `voyage_contextualized_embed`, `inputs` must be an **array of arrays of strings** (a list of documents, each a list of chunks).
3. For `voyage_multimodal_embed`, each input needs a `content` array of valid parts (`text`, `image_url`, `image_base64`).
4. `output_dimension` must be one of `256`, `512`, `1024`, `2048`; `output_dtype` one of `float`/`int8`/`uint8`/`binary`/`ubinary`.
5. Check that the chosen model supports your `output_dimension`/`output_dtype` (quantized dtypes are supported on a subset of models).

---

## `429` Rate limited

**Meaning.** Too many requests in a window.

**Fixes:**

1. The server **auto-retries** with exponential backoff (`VOYAGE_MAX_RETRIES`). Let it run.
2. If it still fails, **slow your request rate** or batch differently.
3. Batch embeddings into one call with an array instead of many calls.
4. Request higher limits in the Voyage dashboard if you consistently hit them.

---

## Timeouts / hangs

**Meaning.** A request exceeded `VOYAGE_TIMEOUT_MS`, or the network stalled.

**Fixes:**

1. Raise `VOYAGE_TIMEOUT_MS` (e.g. `120000`) for large embedding batches or big rerank sets.
2. Check connectivity to `api.voyageai.com`.
3. The server retries timeouts/network errors with backoff.

---

## Poor retrieval quality

**Meaning.** Search returns irrelevant results.

**Fixes:**

1. **Check `input_type`.** Embed documents with `"document"` and queries with `"query"` — mismatches are the #1 quality bug.
2. Confirm the **same model and `output_dimension`** were used for indexing and querying.
3. For long documents, switch to `voyage_contextualized_embed` so chunks keep their context.
4. Add a `voyage_rerank` pass over the top candidates before sending them to the LLM.
5. Revisit chunking — embed coherent, self-contained passages.

---

## Tools don't appear in the client

**Fixes:**

1. Verify the path in `args` is **absolute** and correct.
2. Confirm `command` is `node` and Node 18+ is installed.
3. Restart the MCP client after editing config.
4. Run the server manually (`VOYAGE_API_KEY=pa-your-key node voyage-mcp.mjs`) to surface startup errors.

---

## Multimodal image errors

**Fixes:**

1. Confirm an `image_url` is publicly reachable by Voyage's servers.
2. For `image_base64`, include a valid data URI / base64 payload.
3. Use the correct part shape: `{ "type": "image_url", "image_url": "..." }`.

---

## Other quick checks

| Symptom | Check |
|---------|-------|
| Cost higher than expected | Batch inputs; cache vectors; reduce `output_dimension` |
| Vectors don't match across runs | Same model + `output_dimension`? Re-embed if you changed either |
| `voyage_request` returns `GET`-style error on a POST endpoint | Set `method: "POST"` |
| Key leaking into logs | Should not happen — server redacts; avoid pasting the key elsewhere |

---

## Diagnostic toolkit

| Question | Tool |
|----------|------|
| Is my key valid + connectivity OK? | `voyage_embed` with a tiny `input` |
| Does reranking work? | `voyage_rerank` with a query + 2–3 documents |
| Can I reach a not-yet-wrapped endpoint? | `voyage_request` (`method: "POST"`) |

See [Error Handling](05-error-handling.md) for the full reaction matrix.

> Verification needed: confirm error strings and limits with <https://docs.voyageai.com>.
