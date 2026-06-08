# Links & Resources

> Official Voyage AI links, SDKs, integrations, and the AgentiLab fetchable doc URLs.

## Official

| Resource | URL |
|----------|-----|
| Documentation | [docs.voyageai.com](https://docs.voyageai.com) |
| Dashboard (keys, usage) | [dashboard.voyageai.com](https://dashboard.voyageai.com) |
| Home page | [voyageai.com](https://www.voyageai.com) |
| Pricing | [docs.voyageai.com/docs/pricing](https://docs.voyageai.com/docs/pricing) |
| Text embeddings docs | [docs.voyageai.com/docs/embeddings](https://docs.voyageai.com/docs/embeddings) |
| Reranker docs | [docs.voyageai.com/docs/reranker](https://docs.voyageai.com/docs/reranker) |
| Multimodal docs | [docs.voyageai.com/docs/multimodal-embeddings](https://docs.voyageai.com/docs/multimodal-embeddings) |
| Contextualized docs | [docs.voyageai.com/docs/contextualized-chunk-embeddings](https://docs.voyageai.com/docs/contextualized-chunk-embeddings) |
| FAQ | [docs.voyageai.com/docs/faq](https://docs.voyageai.com/docs/faq) |
| Blog | [blog.voyageai.com](https://blog.voyageai.com) |
| MongoDB Voyage docs | [mongodb.com/docs/voyageai](https://www.mongodb.com/docs/voyageai/) |

## Key facts

| Item | Value |
|------|-------|
| Base URL | `https://api.voyageai.com/v1` |
| Auth | `Authorization: Bearer $VOYAGE_API_KEY` |
| Key prefix | `pa-` |
| Endpoints | `/embeddings`, `/rerank`, `/contextualizedembeddings`, `/multimodalembeddings` |

## SDKs

| Language | Package | Install |
|----------|---------|---------|
| Python | `voyageai` | `pip install voyageai` |
| JS / TS | — (use `fetch`) | native |

## Integrations

| Tool | Package |
|------|---------|
| LangChain (embeddings) | `langchain-voyageai` |
| LangChain (rerank) | `langchain-voyageai` (`VoyageAIRerank`) |
| LlamaIndex (embeddings) | `llama-index-embeddings-voyageai` |
| LlamaIndex (rerank) | `llama-index-postprocessor-voyageai-rerank` |
| Anthropic Claude | `anthropic` (generation side of RAG) |

## Anthropic

| Resource | URL |
|----------|-----|
| Anthropic docs | [docs.anthropic.com](https://docs.anthropic.com) |
| Anthropic embeddings guide | [docs.anthropic.com/en/docs/build-with-claude/embeddings](https://docs.anthropic.com/en/docs/build-with-claude/embeddings) |

## AgentiLab fetchable docs

Every page in this set is available as raw Markdown for agents under:

```
https://www.agentilab.ai/fetch/voyage/api-docs/<path>
```

Examples:

```
https://www.agentilab.ai/fetch/voyage/api-docs/README.md
https://www.agentilab.ai/fetch/voyage/api-docs/02-api-reference/01-embeddings.md
https://www.agentilab.ai/fetch/voyage/api-docs/02-api-reference/02-rerank.md
https://www.agentilab.ai/fetch/voyage/api-docs/04-integrations/05-mcp-server-integration.md
```

## MCP server

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/voyage.mjs -o voyage-mcp.mjs
```

Five tools: `voyage_embed`, `voyage_rerank`, `voyage_contextualized_embed`, `voyage_multimodal_embed`, `voyage_request`. See [MCP server integration](../04-integrations/05-mcp-server-integration.md).

## In these docs

- [README / landing](../README.md)
- [Models overview](../00-overview/04-models-overview.md)
- [All endpoints](../02-api-reference/09-all-endpoints.md)
- [Model cheatsheet](04-model-cheatsheet.md)
- [FAQ](02-faq.md)
