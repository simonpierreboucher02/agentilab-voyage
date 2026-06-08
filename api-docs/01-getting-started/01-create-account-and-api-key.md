# Create an Account & API Key

> Sign up, generate a `pa-`-prefixed API key, and confirm it works in under five minutes.

## 1. Create an account

1. Go to [dashboard.voyageai.com](https://dashboard.voyageai.com).
2. Sign up with email (or SSO). Verify your email if prompted.
3. You now have access to the dashboard, usage metrics, and billing.

## 2. Generate an API key

1. In the dashboard, open the **API Keys** section.
2. Click **Create new secret key**.
3. Give it a descriptive name (e.g. `prod-rag`, `local-dev`).
4. **Copy the key immediately** — it is shown only once. Keys begin with **`pa-`**.

```
pa-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

> **Warning:** Treat the key like a password. Anyone with it can spend against your account. If a key leaks, revoke it in the dashboard and create a new one.

## 3. Store the key as an environment variable

```bash
export VOYAGE_API_KEY="pa-...your-key..."
```

Add it to your shell profile (`~/.zshrc`, `~/.bashrc`) to persist it, or use a `.env` file (and add `.env` to `.gitignore`). See [Environment variables](04-environment-variables.md).

## 4. Verify it works

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "model": "voyage-3.5", "input": "hello voyage" }'
```

A `200` with a `data[0].embedding` array of 1024 numbers means you're set. A `401` means the key is wrong or not exported.

## 5. Understand your free tier

Current models include a generous free allowance (e.g. **200M tokens** for `voyage-4-large`, `voyage-4`, `voyage-4-lite`, `voyage-context-3`, `voyage-code-3`). After that you pay per token. Add a payment method in the dashboard to continue past the free tier. See [Pricing & free tier](05-pricing-and-free-tier.md).

## Key management best practices

| Practice | Why |
|----------|-----|
| One key per environment | Revoke/rotate without breaking everything |
| Never commit keys | Use env vars or a secret manager |
| Server-side only | Never expose a key in browser/mobile clients |
| Rotate periodically | Limits blast radius of a leak |
| Set up billing alerts | Avoid surprise bills |

## Next steps

- [Authentication](02-authentication.md)
- [Your first embedding](03-first-embedding.md)
