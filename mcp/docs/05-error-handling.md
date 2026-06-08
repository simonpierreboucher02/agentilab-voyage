# 05 — Error Handling

The Voyage MCP server normalizes failures into a consistent, typed error envelope and handles transient problems automatically. This page explains every failure mode and how an agent should react.

---

## Error envelope

When a tool fails, it returns an MCP error result:

```json
{
  "isError": true,
  "content": [
    { "type": "text", "text": "{\"error\":{\"type\":\"auth\",\"message\":\"Invalid API key\",\"status\":401}}" }
  ]
}
```

The `text` payload is a JSON string. Parse it to read the typed error:

| Field | Meaning |
|-------|---------|
| `type` | One of `auth`, `validation`, `rate_limit`, `timeout`, `server`, `network` |
| `message` | Human-readable cause (with the API key redacted) |
| `status` | HTTP status code when applicable |

Voyage returns errors in a `{ "detail": "..." }` shape; the server parses that and maps it into the typed envelope above.

---

## Error types

| Type | Typical status | Cause | Server behavior | Agent reaction |
|------|----------------|-------|-----------------|----------------|
| `auth` | `401` / `403` | Missing/invalid key | Surfaced immediately (not retried) | Stop. Fix `VOYAGE_API_KEY`. |
| `validation` | `400` / `422` | Bad arguments (e.g. empty `input`, malformed `inputs` shape, invalid `output_dimension`) | Failed fast, before the network call when possible | Fix the arguments and retry. |
| `rate_limit` | `429` | Too many requests | **Retried** with exponential backoff (up to `VOYAGE_MAX_RETRIES`) | If still failing, slow down. |
| `timeout` | — | Request exceeded `VOYAGE_TIMEOUT_MS` | **Retried** with backoff | Raise `VOYAGE_TIMEOUT_MS` for large batches. |
| `server` | `5xx` | Voyage server-side error | **Retried** with backoff | If exhausted, retry later. |
| `network` | — | Connection failure / DNS / reset | **Retried** with backoff | Check connectivity to `api.voyageai.com`. |

> A `404` (unknown model or endpoint) surfaces as a `validation`/`server` style error depending on the response; verify the model id or the path against <https://docs.voyageai.com>.

---

## Automatic robustness

The server applies these without agent involvement:

- **Validation** — bad arguments fail fast with a clear message before any network call.
- **Retry** — `429`, `5xx`, timeout, and network errors are retried with exponential backoff, up to `VOYAGE_MAX_RETRIES` (default `3`).
- **Timeout** — each request is bounded by `VOYAGE_TIMEOUT_MS` (default `60000`); a timeout becomes a typed `timeout` error.
- **Redaction** — the API key is removed from all error messages and logs.

> Note: every *successful* retry still bills tokens. Retries help with transient failures, not with cost.

---

## Recommended agent handling

```text
1. Call the tool (e.g. voyage_embed).
2. If result.isError -> parse content[0].text as JSON, read error.type:
   - "auth"       -> abort; report key problem. Do not blind-retry.
   - "validation" -> fix arguments (model id, input shape) and retry.
   - "rate_limit" -> let server retries run; if still failing, slow down.
   - "timeout"    -> raise VOYAGE_TIMEOUT_MS; retry once.
   - "server"     -> retry later (server already backed off).
   - "network"    -> check connectivity; retry.
3. On success -> read usage.total_tokens; cite model id + tokens.
```

---

## Examples

**Auth error (do not retry):**

```json
{ "error": { "type": "auth", "message": "Invalid API key", "status": 401 } }
```

**Validation error (fix args):**

```json
{ "error": { "type": "validation", "message": "`inputs` must be an array of arrays of strings", "status": 422 } }
```

**Rate limit (auto-retried):**

```json
{ "error": { "type": "rate_limit", "message": "Rate limit exceeded", "status": 429 } }
```

**Timeout (auto-retried):**

```json
{ "error": { "type": "timeout", "message": "Request exceeded VOYAGE_TIMEOUT_MS" } }
```

See [Troubleshooting](08-troubleshooting.md) for symptom-by-symptom fixes.

> Verification needed: confirm status codes and error semantics with <https://docs.voyageai.com>.
