# Authentication

> Every Voyage request authenticates with a bearer token in the `Authorization` header. Here's how to do it safely in each language.

## The header

```
Authorization: Bearer $VOYAGE_API_KEY
```

- Sent on **every** request.
- The key is prefixed `pa-`.
- No query-string auth, no cookies, no sessions.

## cURL

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "model": "voyage-3.5", "input": "authenticate me" }'
```

## Python — official SDK

The `voyageai` SDK reads `VOYAGE_API_KEY` from the environment automatically:

```python
import voyageai

vo = voyageai.Client()  # picks up VOYAGE_API_KEY
# or pass explicitly:
vo = voyageai.Client(api_key="pa-...")  # avoid hard-coding
```

## Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.voyageai.com/v1/embeddings",
    headers={
        "Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
        "Content-Type": "application/json",
    },
    json={"model": "voyage-3.5", "input": "authenticate me"},
)
resp.raise_for_status()
print(resp.json()["data"][0]["embedding"][:5])
```

## JavaScript / TypeScript — fetch

```javascript
const resp = await fetch("https://api.voyageai.com/v1/embeddings", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ model: "voyage-3.5", input: "authenticate me" }),
});
const data = await resp.json();
console.log(data.data[0].embedding.slice(0, 5));
```

## Authentication failures

| Status | Cause | Fix |
|--------|-------|-----|
| `401` | Missing/invalid/revoked key | Re-check the key; confirm `VOYAGE_API_KEY` is exported |
| `401` | Wrong header format | Must be `Authorization: Bearer pa-...` |
| `429` | Quota / rate limit | Add billing, slow down, or retry with backoff |

A `401` body looks like:

```json
{ "detail": "Provided API key is invalid." }
```

## Security rules

> **Warning:** Do not embed keys in front-end code, mobile apps, public repos, screenshots, or logs. Browser/mobile clients should call **your** backend, which holds the key.

- Use environment variables or a secret manager (AWS Secrets Manager, Vault, Doppler).
- One key per environment; rotate regularly.
- Revoke a leaked key immediately in the dashboard.

## Next steps

- [Environment variables](04-environment-variables.md)
- [Your first embedding](03-first-embedding.md)
- [Errors & rate limits](../02-api-reference/08-errors-and-rate-limits.md)
