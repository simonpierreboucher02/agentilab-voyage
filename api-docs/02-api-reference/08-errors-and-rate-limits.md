# Errors & Rate Limits

> Voyage returns non-2xx HTTP status codes with a JSON `detail` body. Handle `429` with backoff and `4xx` by fixing the request.

## Error response shapes

Voyage uses two body shapes depending on the error.

**Simple message** (auth, quota, server):

```json
{ "detail": "Provided API key is invalid." }
```

**Validation error** (bad/missing fields) — a list:

```json
{
  "detail": [
    { "msg": "field required", "loc": ["body", "model"] }
  ]
}
```

| Field | Meaning |
|-------|---------|
| `detail` (string) | Human-readable error message |
| `detail` (array) | Validation issues, each with `msg` and `loc` (path to the offending field) |

## Status codes

| Status | Meaning | What to do |
|--------|---------|------------|
| `200` | Success | — |
| `400` | Bad request | Fix params (model name, input shape) |
| `401` | Invalid/missing API key | Check `VOYAGE_API_KEY` and `Bearer` header |
| `422` | Validation error | Inspect `detail[].loc` and correct fields |
| `429` | Rate limit / quota exceeded | Back off and retry; add billing if quota |
| `500` / `502` / `503` | Server error | Retry with exponential backoff |

## Common validation errors

| Symptom | Likely cause |
|---------|--------------|
| `model` field required | Missing `model` |
| `input` field required | Missing `input` (or `inputs` for contextualized/multimodal) |
| Invalid `output_dimension` | Value not in 256/512/1024/2048, or model doesn't support Matryoshka |
| Invalid `output_dtype` | Not one of float/int8/uint8/binary/ubinary |
| Input exceeds context | Set `truncation:true` or chunk the text |
| Too many inputs | Exceeded 1,000-item batch or total-token cap |

## Rate limits

Voyage enforces rate limits per account (requests per minute and tokens per minute), which vary by tier and increase as your usage history grows. When you exceed them you get `429`. Handle it by:

1. Reading any `Retry-After` header if present.
2. Backing off exponentially with jitter.
3. Retrying idempotently (embedding requests are safe to retry).

### Exponential backoff (Python)

```python
import time, random, requests

def embed_with_retry(payload, headers, max_retries=5):
    url = "https://api.voyageai.com/v1/embeddings"
    for attempt in range(max_retries):
        r = requests.post(url, headers=headers, json=payload)
        if r.status_code == 429 or r.status_code >= 500:
            wait = min(2 ** attempt + random.random(), 30)
            time.sleep(wait)
            continue
        r.raise_for_status()
        return r.json()
    raise RuntimeError("exhausted retries")
```

> **Note:** The official `voyageai` SDK already retries transient errors with backoff. Prefer it for production.

### Backoff (JavaScript)

```javascript
async function embedWithRetry(payload, maxRetries = 5) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const r = await fetch("https://api.voyageai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (r.status === 429 || r.status >= 500) {
      const wait = Math.min(2 ** attempt * 1000 + Math.random() * 1000, 30000);
      await new Promise((res) => setTimeout(res, wait));
      continue;
    }
    if (!r.ok) throw new Error(`Voyage error ${r.status}: ${await r.text()}`);
    return r.json();
  }
  throw new Error("exhausted retries");
}
```

## Handling errors cleanly

```python
import requests

try:
    r = requests.post(url, headers=headers, json=payload)
    r.raise_for_status()
except requests.HTTPError:
    err = r.json().get("detail")
    if isinstance(err, list):
        for e in err:
            print("validation:", e["loc"], e["msg"])
    else:
        print("error:", err)
```

## Related

- [Rate limits & batching](../05-production-patterns/02-rate-limits-and-batching.md)
- [Troubleshooting](../07-reference/03-troubleshooting.md)
