# Voyage AI Skill

This skill teaches an agent how to use the **Voyage AI MCP server** effectively: one `pa-` key for **text embeddings, reranking, contextualized chunk embeddings, and multimodal (text+image) embeddings** to power semantic search and RAG.

---

## What's here

| File | Purpose |
|------|---------|
| [SKILL.md](SKILL.md) | The featured playbook — numbered sections, imperative voice |
| [reference/models.md](reference/models.md) | Model ids (embedding, rerank, contextualized, multimodal), dimensions, discovery |
| [reference/endpoints.md](reference/endpoints.md) | The 5 tools + pointer to API docs |
| [reference/parameters.md](reference/parameters.md) | `input_type`, `output_dimension`, `output_dtype`, rerank `top_k`, multimodal parts |
| [reference/common-errors.md](reference/common-errors.md) | Typed-error catalog + reactions |
| [reference/best-practices.md](reference/best-practices.md) | Model choice, `input_type` discipline, cost, security |
| [recipes/semantic-search.md](recipes/semantic-search.md) | Embed → store → query → search |
| [recipes/rerank-results.md](recipes/rerank-results.md) | Two-stage retrieve + rerank |
| [recipes/multimodal-search.md](recipes/multimodal-search.md) | Search over text + images |
| [recipes/contextual-chunks.md](recipes/contextual-chunks.md) | Long-document chunk embeddings with context |
| [prompts/model-selection.md](prompts/model-selection.md) | Reusable model-selection prompt template |
| [prompts/rag-design.md](prompts/rag-design.md) | Reusable RAG-pipeline design prompt template |
| [tests/skill-evaluation.md](tests/skill-evaluation.md) | Evaluation checklist |
| [tests/failure-cases.md](tests/failure-cases.md) | Bad behaviors + corrected versions |

## Skill vs. MCP server

- The **MCP server** (`../mcp/`) is the runtime that exposes 5 callable tools.
- This **skill** is the guidance an agent reads to use those tools well.

Use both together. Start with [SKILL.md](SKILL.md).

## Quick start

1. Ensure the Voyage MCP server is configured with `VOYAGE_API_KEY` (a `pa-...` key).
2. Default to `voyage-3.5` for embeddings and `rerank-2.5` for reranking.
3. Embed **documents** with `input_type: "document"` and **queries** with `input_type: "query"` — and keep them matched.
4. Two-stage retrieval: vector search for recall, `voyage_rerank` for precision.
5. Cite the embedding model, rerank model, and usage tokens in every answer.

> Verification needed: confirm details with <https://docs.voyageai.com>.
