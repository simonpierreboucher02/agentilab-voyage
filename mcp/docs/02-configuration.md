# 02 — Configuration

This page covers every environment variable the Voyage MCP server reads, and how to configure it per MCP client.

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VOYAGE_API_KEY` | **Yes** | — | Your Voyage key (prefixed `pa-`). Sent as `Authorization: Bearer <key>`. Get one at <https://dashboard.voyageai.com>. |
| `VOYAGE_API_BASE_URL` | No | `https://api.voyageai.com/v1` | Override the API base URL (proxy, gateway, or self-hosted relay). |
| `VOYAGE_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds. Increase for large embedding batches. |
| `VOYAGE_MAX_RETRIES` | No | `3` | Number of automatic retries on `429`, `5xx`, timeout, and network failures (exponential backoff). |
| `LOG_LEVEL` | No | `info` | Logging verbosity: `debug`, `info`, `warn`, `error`. `debug` shows request lifecycle (key always redacted). |

---

## Base URL override

By default the server talks to `https://api.voyageai.com/v1`. Set `VOYAGE_API_BASE_URL` to route through a proxy, a regional gateway, or a self-hosted relay:

```json
"env": {
  "VOYAGE_API_KEY": "pa-your-key",
  "VOYAGE_API_BASE_URL": "https://your-proxy.example.com/v1"
}
```

> A custom base URL will see your key and traffic. Use HTTPS and only point at endpoints you trust.

---

## Robustness settings

| Setting | What it controls | Tuning advice |
|---------|------------------|---------------|
| `VOYAGE_TIMEOUT_MS` | How long a single HTTP call may take | Raise to `120000`+ for large embedding batches or large rerank document sets; lower for snappy failure detection |
| `VOYAGE_MAX_RETRIES` | Retries on `429`/`5xx`/timeout/network | `3` is a good default; raise cautiously — each retry costs latency, and successful retries still bill tokens |

The server validates inputs, applies the timeout, retries transient failures with backoff, returns **typed errors** (auth / validation / rate_limit / timeout / server / network), and **redacts the API key** from every log line and error message. See [Error Handling](05-error-handling.md).

---

## Per-client configuration

### Claude Desktop

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "voyage": {
      "command": "node",
      "args": ["/absolute/path/to/voyage-mcp.mjs"],
      "env": {
        "VOYAGE_API_KEY": "pa-your-key",
        "VOYAGE_MAX_RETRIES": "3",
        "VOYAGE_TIMEOUT_MS": "60000"
      }
    }
  }
}
```

Restart the app after editing.

### Claude Code

Add the server via CLI or config — conceptually identical: a `command` (`node`), `args` (path to `voyage-mcp.mjs`), and an `env` block carrying `VOYAGE_API_KEY`.

```bash
claude mcp add voyage -- node /absolute/path/to/voyage-mcp.mjs
```

Then set `VOYAGE_API_KEY` in the environment used to launch Claude Code, or in the MCP entry's `env`.

### Cursor / generic MCP host

Any MCP host that supports stdio servers can launch this one:

```jsonc
{
  "command": "node",
  "args": ["/absolute/path/to/voyage-mcp.mjs"],
  "env": { "VOYAGE_API_KEY": "pa-your-key" }
}
```

---

## Prebuilt vs. installer paths

| Install | `command` | `args` |
|---------|-----------|--------|
| Prebuilt bundle | `node` | `["/absolute/path/to/voyage-mcp.mjs"]` |
| Installer output | `node` | path printed by `install.sh` |

Prefer **absolute paths** in client config so the server launches regardless of working directory.

---

## Secrets handling

- Inject `VOYAGE_API_KEY` from your client's secret store or environment — **never** commit the real key.
- In shared/example configs, always use the literal placeholder `pa-your-key`.
- The server redacts the key from logs, but you are responsible for keeping the config file out of version control.

See [Security](04-security.md) and [Production Deployment](07-production-deployment.md).

> Verification needed: confirm env defaults and base URL with <https://docs.voyageai.com>.
