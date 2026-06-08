# Reference — Common Errors

Error catalog for the Voyage MCP server and the correct agent reaction to each. Errors surface as `{ "isError": true, "content": [{ "type": "text", "text": "<json>" }] }`; the `text` is a JSON string with `{ "error": { "type", "message", "status?" } }` and the `pa-` key redacted. Voyage's upstream `{ "detail": "..." }` shape is mapped into this typed envelope.

---

## Quick table

| `error.type` / status | Cause | Reaction |
|-----------------------|-------|----------|
| `auth` / `401` | Missing/invalid `VOYAGE_API_KEY` | Stop; fix the key. Don't retry blindly. |
| `auth` / `403` | Key not authorized | Check the key in the dashboard; use a valid `pa-` key. |
| `validation` / `400`,`422` | Bad arguments | Fix args (input shape, `output_dimension`) and retry. |
| `rate_limit` / `429` | Rate limited | Let server retries run; back off. |
| `timeout` | Exceeded `VOYAGE_TIMEOUT_MS` | Raise the timeout; retry once. |
| `server` / `5xx` | Voyage server error | Server retries; then retry later. |
| `network` | Connection failure | Check connectivity to `api.voyageai.com`; retry. |
| `404` | Unknown model or endpoint | Verify model id / path against docs. |

---

## `auth` — `401` / `403`

The key is missing, malformed, revoked, or unauthorized. Confirm `VOYAGE_API_KEY` is set in the MCP env and starts with `pa-`. Restart the client after fixing. Do not loop retries — they will all fail.

## `validation` — `400` / `422`

Bad arguments. Most common cases:

- Empty `input` / `documents`.
- `voyage_contextualized_embed` `inputs` not an **array of arrays of strings**.
- `voyage_multimodal_embed` malformed `content` parts.
- `output_dimension` not in `{256,512,1024,2048}`, or `output_dtype` not supported by the model.

Fix the shape and retry.

## `rate_limit` — `429`

Too many requests. The server auto-retries with exponential backoff (`VOYAGE_MAX_RETRIES`). If still failing, slow down, batch differently, or request higher limits in the dashboard.

## `timeout`

The request exceeded `VOYAGE_TIMEOUT_MS`. Common on large embedding batches or big rerank sets. Raise `VOYAGE_TIMEOUT_MS` (e.g. `120000`) and retry.

## `server` / `network`

Transient infrastructure failures. The server retries with backoff. If exhausted, wait and retry; check connectivity to `api.voyageai.com` for `network` errors.

## `404` — model/endpoint not found

The model id is wrong/stale, or the `voyage_request` path doesn't exist (or `method` wasn't `POST`). Use a current id (`voyage-3.5`, `rerank-2.5`, `voyage-context-3`, `voyage-multimodal-3`) and verify paths against <https://docs.voyageai.com>.

---

## Non-error quality "failures"

These don't raise errors but ruin results — treat them as bugs:

| Symptom | Cause | Fix |
|---------|-------|-----|
| Irrelevant search results | `input_type` mismatch | `document` at index, `query` at search |
| Similarity scores meaningless | Different model/dimension across stages | Re-embed consistently |
| Noisy LLM answers | No rerank stage | Add `voyage_rerank` before the LLM |

---

## Decision flow

```text
auth/401,403    -> fix key, stop
validation/4xx  -> fix args (input shape, dimension), retry
rate_limit/429  -> back off (server already retries)
timeout         -> raise VOYAGE_TIMEOUT_MS, retry once
server/network  -> retry later
404             -> verify id/path (and method:"POST" for voyage_request)
success         -> cite model id(s) + usage tokens
```

See the MCP [Error Handling](../../mcp/docs/05-error-handling.md) and [Troubleshooting](../../mcp/docs/08-troubleshooting.md).
