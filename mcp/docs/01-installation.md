# 01 — Installation

This guide installs the **Voyage AI MCP server** and connects it to an MCP client (Claude Desktop, Claude Code, Cursor, etc.). There is **no `git clone`** — you install straight from AgentiLab. The server is the standalone Node.js package `voyage-mcp` (Node ≥ 18, stdio transport).

---

## Prerequisites

| Requirement | Notes |
|-------------|-------|
| **Node.js 18+** | Required for both install paths. Check with `node --version`. |
| **A Voyage API key** | A `pa-`-prefixed key. See below. |
| **An MCP client** | Claude Desktop, Claude Code, Cursor, or any MCP-capable host. |

---

## Step 1 — Get a Voyage API key

1. Go to **<https://dashboard.voyageai.com>**.
2. Sign in (or create an account) and open the **API Keys** section.
3. Create a key and give it a label (e.g. `agentilab-mcp`).
4. Copy the key — it starts with **`pa-`**. **Store it securely**; you may not be able to view it again.

> New accounts include a generous free token allowance (~200M tokens) on current models, so you can test the full server before spending. You will reference this key via the `VOYAGE_API_KEY` environment variable. Never paste it into a file committed to version control. Use the placeholder `pa-your-key` in shared configs.

---

## Step 2 — Install the server

### Option A — Prebuilt single-file bundle (Node only, recommended)

The fastest path. Downloads one self-contained ES module.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/voyage.mjs -o voyage-mcp.mjs
```

Verify it runs (it will wait for MCP stdio input — press Ctrl-C to exit):

```bash
VOYAGE_API_KEY=pa-your-key node voyage-mcp.mjs
```

No dependency install, no build step. Just Node.

### Option B — One-command installer

```bash
curl -fsSL https://www.agentilab.ai/fetch/voyage/install.sh | bash
```

The installer will:

1. Fetch the `voyage-mcp` package into a working directory.
2. Install dependencies if required.
3. Print the absolute path to run (e.g. the `voyage-mcp.mjs` bundle or an entry script).

Note the absolute path — you will use it in your client config.

---

## Step 3 — Smoke test

Confirm the server starts and your key is accepted. Start it with a valid key and watch for a clean startup (no auth error). With `LOG_LEVEL=debug`, you will see initialization logs (the key always redacted).

```bash
VOYAGE_API_KEY=pa-your-key LOG_LEVEL=debug node voyage-mcp.mjs
```

If you see a `401`-related message, your key is missing or invalid — recheck Step 1.

---

## Step 4 — Connect to your MCP client

### Claude Desktop

Edit `claude_desktop_config.json`:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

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

Restart Claude Desktop. The `voyage` tools should appear in the tool list.

### Claude Code

Use the MCP add command, or edit your project/user MCP config to point at the same `command`/`args`/`env`:

```bash
claude mcp add voyage -- node /absolute/path/to/voyage-mcp.mjs
```

Then set `VOYAGE_API_KEY` in the launch environment or the MCP entry's `env`. See [Configuration](02-configuration.md) for per-client details.

### Cursor

Add an MCP server entry with the same `command`/`args`/`env` shape in Cursor's MCP settings.

---

## Step 5 — Verify the tools

Ask your agent to call `voyage_embed` with a tiny input. A successful response returns a vector — confirming the full chain (key + connectivity + tool) works.

```json
{ "name": "voyage_embed", "arguments": { "input": "hello", "input_type": "document" } }
```

A successful response includes a `data[0].embedding` array (1024 numbers for `voyage-3.5`) and a `usage.total_tokens` count.

---

## Next steps

- [02 — Configuration](02-configuration.md) — all env vars, base-url override, per-client setup.
- [03 — Tools Reference](03-tools-reference.md) — the 5 tools in detail.

> Verification needed: confirm the install URLs and key-creation flow with <https://docs.voyageai.com>.
