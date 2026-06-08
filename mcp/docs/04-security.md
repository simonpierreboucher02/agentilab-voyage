# 04 — Security

The Voyage MCP server handles a long-lived secret (your `VOYAGE_API_KEY`) that can spend real money. Treat it accordingly.

---

## The key is money

Your `VOYAGE_API_KEY` (a `pa-`-prefixed key) authorizes paid token usage against your account. Anyone who obtains it can spend your balance. Protect it like a credit card number.

---

## Built-in protections

| Protection | What it does |
|------------|--------------|
| **Key redaction** | The server scrubs the API key from logs and error messages, so the `pa-` value never appears in transcripts, stack traces, or debug output. |
| **Env-only key** | The key is read **only** from `VOYAGE_API_KEY`. It is never accepted as a tool argument, so it cannot leak through call payloads. |
| **Typed errors** | Errors are normalized into typed envelopes before surfacing, preventing raw upstream responses (which could echo headers) from leaking secrets. |
| **All output redacted** | Every tool's output passes through redaction, so even a generic `voyage_request` response cannot echo the key. |

---

## Your responsibilities

1. **Never commit the real key.** Use the placeholder `pa-your-key` in any config that lands in version control. Add config files containing secrets to `.gitignore`.
2. **Inject via secret store.** In production, supply `VOYAGE_API_KEY` from a secrets manager or environment, not a checked-in file.
3. **Use a per-app key.** Issue a dedicated key per deployment in the Voyage dashboard so a leak is bounded and easy to rotate.
4. **Rotate on suspicion.** If a key may have leaked (e.g. pasted into a log, screen-shared), revoke it immediately in the Voyage dashboard and issue a new one.
5. **Avoid `LOG_LEVEL=debug` in shared environments.** Even with redaction, verbose logs can reveal the text and images you embed.

---

## Data flow and privacy

- Text, chunks, and images you embed transit to Voyage's API. Sensitive data sent in `input`, `documents`, `inputs`, or image inputs is exposed to Voyage per its data policies.
- Image URLs you pass for multimodal embedding are fetched by Voyage's servers — don't pass URLs to private resources you wouldn't want Voyage to access.
- Embeddings are derived from your content; treat the resulting vectors and the source text with the same confidentiality you'd apply to the originals.

---

## Network

- All traffic goes to `VOYAGE_API_BASE_URL` (default `https://api.voyageai.com/v1`) over HTTPS.
- If you set a custom base URL (proxy/relay), ensure it is also HTTPS and trusted — it will see your key and traffic.

---

## Checklist

- [ ] Real `pa-` key stored in a secret manager, never in git.
- [ ] Config files with secrets are git-ignored.
- [ ] Per-app key in the Voyage dashboard.
- [ ] `LOG_LEVEL` not set to `debug` in production.
- [ ] Rotation plan if a key is exposed.
- [ ] No private/sensitive image URLs passed to multimodal calls.

See also: [Configuration](02-configuration.md), [Production Deployment](07-production-deployment.md).

> Verification needed: confirm key-scoping and data-policy details with <https://docs.voyageai.com>.
