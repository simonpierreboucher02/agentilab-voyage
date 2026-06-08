<div align="center">

# Voyage AI

### Voyage AI's API for state-of-the-art text embeddings, reranking, contextualized chunk embeddings, and multimodal (text+image) embeddings — the embedding provider recommended by Anthropic for retrieval and RAG. Supports configurable dimensions (Matryoshka), quantized dtypes, and domain models (code, finance, law).

![Provider](https://img.shields.io/badge/provider-Voyage%20AI-6E56CF)
![Docs](https://img.shields.io/badge/docs-45_pages-blue)
![MCP tools](https://img.shields.io/badge/MCP_tools-5-22C55E)
![Skill](https://img.shields.io/badge/skill-4_recipes-F97316)
![API docs](https://img.shields.io/badge/API-✓-success)
![MCP server](https://img.shields.io/badge/MCP-✓-success)
![Agent skill](https://img.shields.io/badge/Skill-✓-success)

</div>

---

> **Author:** [Simon-Pierre Boucher](https://github.com/simonpierreboucher02) · spbou4@icloud.com
> Part of the **[AgentiLab](https://www.agentilab.ai)** provider knowledge base.

**Categories:** Embeddings · Reranking

**Tags:** `embeddings` `rerank` `retrieval` `rag` `semantic-search` `multimodal` `voyage` `anthropic` `agents`

This repository bundles everything an AI agent (or a developer) needs to use the
**Voyage AI** API: human-readable **documentation**, a ready-to-run **MCP server**, and a
packaged **agent skill**.

## 📊 At a glance

| Asset | Contents |
|-------|----------|
| 📚 **API docs** | 45 markdown pages |
| 🔌 **MCP server** | 5 tools · 27 TypeScript files |
| 🧠 **Agent skill** | 4 recipes · 2 prompts |
| 🗂️ **Total files** | 106 |
| 🔑 **Env vars** | `VOYAGE_API_KEY` |
| 🛡️ **Auth** | Bearer token (Authorization header). API keys are prefixed 'pa-'. Get one at https://dashboard.voyageai.com. |
| 💳 **Pricing** | Usage-based, billed per token by model (e.g. voyage-4-lite $0.02/M, voyage-4-large $0.12/M, rerank-2.5 $0.05/M); ~200M free tokens for current models; Batch API ~33% cheaper. |

## 📦 What's inside

### 📚 `api-docs/` — Documentation
Structured, example-rich docs covering overview, getting started, the full API
reference, code examples, agent integrations, production patterns and recipes.
Start at [`api-docs/README.md`](api-docs/README.md).

### 🔌 `mcp/` — Model Context Protocol server
A typed MCP server exposing Voyage AI as agent tools:

`voyage_embed` · `voyage_rerank` · `voyage_contextualized_embed` · `voyage_multimodal_embed` · `voyage_request`

Install, configuration and a tools reference live in
[`mcp/README.md`](mcp/README.md) and [`mcp/docs/`](mcp/docs).
Drop-in client config: [`mcp/examples/claude-desktop-config.json`](mcp/examples/claude-desktop-config.json).

### 🧠 `skill/` — Agent skill
A portable skill (recipes, prompts, reference and evaluation tests) that teaches
an agent how to use Voyage AI effectively. See [`skill/SKILL.md`](skill/SKILL.md).

## 🚀 Quick start (MCP server)

```bash
cd mcp/server
npm install
cp .env.example .env        # set VOYAGE_API_KEY
npm run build && npm start
```

Then point any MCP client (e.g. Claude Desktop) at the server using the example config.

## 🔗 Links

- 🌐 Website: https://www.voyageai.com
- 📖 Official docs: https://docs.voyageai.com
- 🧪 AgentiLab: https://www.agentilab.ai

## 👤 Author

**Simon-Pierre Boucher**
GitHub: [@simonpierreboucher02](https://github.com/simonpierreboucher02) · Email: spbou4@icloud.com
