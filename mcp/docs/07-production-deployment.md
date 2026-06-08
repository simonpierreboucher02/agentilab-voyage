# 07 — Production Deployment

Running the Voyage MCP server reliably and cost-safely in production.

---

## Transport: stdio vs. container

The server speaks MCP over **stdio**. Two common deployment shapes:

### Local stdio (desktop / single-user)

The MCP client (Claude Desktop, Claude Code, Cursor) launches the server as a child process via `command` + `args`. Simplest setup; the key lives in the client's `env` block.

```json
{
  "mcpServers": {
    "voyage": {
      "command": "node",
      "args": ["/absolute/path/to/voyage-mcp.mjs"],
      "env": { "VOYAGE_API_KEY": "pa-your-key" }
    }
  }
}
```

### Containerized stdio (servers / shared hosts)

Package the prebuilt bundle into a container and launch it as the stdio command. Inject the key from the orchestrator's secret store.

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY voyage-mcp.mjs ./
# VOYAGE_API_KEY supplied at runtime, never baked into the image
ENTRYPOINT ["node", "voyage-mcp.mjs"]
```

```bash
docker run --rm -i \
  -e VOYAGE_API_KEY="$VOYAGE_API_KEY" \
  -e VOYAGE_MAX_RETRIES="3" \
  voyage-mcp
```

> Use `-i` (interactive) so stdio stays connected. Do **not** bake the key into the image.

---

## Secrets

- Supply `VOYAGE_API_KEY` from a **secret manager** (Vault, AWS/GCP Secrets Manager, Kubernetes Secret), injected as an env var at launch.
- Never commit the key; use `pa-your-key` in any tracked config.
- Use a **dedicated key** per deployment so a leak is bounded.
- Rely on the server's key redaction, and avoid `LOG_LEVEL=debug` in prod.

See [Security](04-security.md).

---

## Cost monitoring

| Mechanism | How |
|-----------|-----|
| Per-call usage | Read `usage.total_tokens` from each tool response |
| Account | Track spend and the free-token allowance in the Voyage dashboard |

Operational practices:

- **Batch embeddings** — one call with an array beats N single calls.
- **Cache embeddings** — vectors are stable for a given input + model + dimension; never re-embed unchanged text.
- **Shrink storage** — use `output_dimension` and quantized `output_dtype` (`int8`/`binary`) for large indexes.
- **Rerank a shortlist** — keep the candidate set focused; rerank cost scales with document count and length.
- **Use the Batch API** (via `voyage_request`) for large offline jobs — roughly a third cheaper than synchronous calls.
- **Log model id + tokens** per call for auditing.

---

## Tuning

| Setting | Production guidance |
|---------|---------------------|
| `VOYAGE_TIMEOUT_MS` | Raise for large embedding batches or big rerank sets (e.g. `120000`) |
| `VOYAGE_MAX_RETRIES` | `3` is sane; remember retries add latency and still bill on success |
| `LOG_LEVEL` | `info` or `warn` in prod; never `debug` on shared hosts |

---

## Health & readiness

- A tiny `voyage_embed` (`input: "ok"`) is a good liveness check (validates key + connectivity).
- Track `429` frequency; sustained rate limiting may mean you need to slow down or request higher limits.

---

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff (`VOYAGE_MAX_RETRIES`).
- For endpoints not wrapped by a dedicated tool, reach them via `voyage_request` (set `method: "POST"`).
- Set generous `VOYAGE_TIMEOUT_MS` for large-batch workloads to avoid premature timeouts.
- **Keep the index consistent.** Re-indexing with a different model or `output_dimension` invalidates similarity against existing vectors — re-embed the whole corpus when you change either.

See [Configuration](02-configuration.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm deployment/limit details with <https://docs.voyageai.com>.
