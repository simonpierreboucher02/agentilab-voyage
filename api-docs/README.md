# Voyage AI API Documentation

> Ultra-detailed, runnable reference for the **Voyage AI API** — best-in-class **text embeddings**, **rerankers**, **contextualized chunk embeddings**, and **multimodal (text + image) embeddings**. Voyage is **Anthropic's recommended embedding provider** for building retrieval-augmented generation (RAG), semantic search, classification, and clustering on top of Claude.

The Voyage AI API exposes state-of-the-art retrieval models through a clean REST interface at `https://api.voyageai.com/v1`. You send text (or images), you get back dense vectors — or, for the reranker, relevance scores. There is no chat/generation here: Voyage is a **retrieval** API designed to pair with a generation model such as Claude.

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-3.5",
    "input": "The quick brown fox jumps over the lazy dog.",
    "input_type": "document"
  }'
```

---

## Quickstart (60 seconds)

1. **Create an account** at [dashboard.voyageai.com](https://dashboard.voyageai.com) and generate an API key (keys start with `pa-`).
2. **Export the key** so every example below works unchanged:
   ```bash
   export VOYAGE_API_KEY="pa-...your-key..."
   ```
3. **Send your first request** with cURL (above) or the official Python SDK:
   ```python
   import voyageai

   vo = voyageai.Client()  # reads VOYAGE_API_KEY from the environment
   result = vo.embed(
       ["The quick brown fox jumps over the lazy dog."],
       model="voyage-3.5",
       input_type="document",
   )
   print(len(result.embeddings[0]))  # 1024
   ```

> **Note:** Authentication is always via the `Authorization: Bearer <key>` HTTP header — never a query parameter. Treat your key like a password.

---

## Why Voyage AI?

| Capability | Summary |
|------------|---------|
| **Anthropic's pick** | Anthropic recommends Voyage embeddings for RAG with Claude. Voyage AI is part of MongoDB. |
| **Best-in-class retrieval** | `voyage-4-large` leads general-purpose and multilingual retrieval benchmarks; domain models for code, finance, and law. |
| **Rerankers** | `rerank-2.5` cross-encoder reorders candidates for a large precision boost over pure vector search. |
| **Contextualized chunks** | `voyage-context-3` embeds each chunk *with awareness of its neighbors* — better long-document retrieval. |
| **Multimodal** | `voyage-multimodal-3` embeds interleaved text and images into one shared vector space. |
| **Matryoshka + quantization** | Choose `output_dimension` (256/512/1024/2048) and `output_dtype` (float/int8/binary) to trade quality for storage and speed. |
| **Generous free tier** | 200M free tokens on current models; usage-based pricing thereafter; Batch API ~33% cheaper. |

---

## Documentation map

### 00 — Overview
- [What is Voyage AI?](00-overview/01-what-is-voyage.md)
- [Core use cases](00-overview/02-core-use-cases.md)
- [API design & authentication](00-overview/03-api-design-and-auth.md)
- [Models overview](00-overview/04-models-overview.md)
- [Embeddings concepts](00-overview/05-embeddings-concepts.md)

### 01 — Getting started
- [Create an account & API key](01-getting-started/01-create-account-and-api-key.md)
- [Authentication](01-getting-started/02-authentication.md)
- [Your first embedding](01-getting-started/03-first-embedding.md)
- [Environment variables](01-getting-started/04-environment-variables.md)
- [Pricing & free tier](01-getting-started/05-pricing-and-free-tier.md)

### 02 — API reference
- [Embeddings](02-api-reference/01-embeddings.md)
- [Rerank](02-api-reference/02-rerank.md)
- [Contextualized embeddings](02-api-reference/03-contextualized-embeddings.md)
- [Multimodal embeddings](02-api-reference/04-multimodal-embeddings.md)
- [input_type & retrieval prompts](02-api-reference/05-input-type-and-prompts.md)
- [Output dimensions & dtypes](02-api-reference/06-output-dimensions-and-dtypes.md)
- [Tokenization & limits](02-api-reference/07-tokenization-and-limits.md)
- [Errors & rate limits](02-api-reference/08-errors-and-rate-limits.md)
- [All endpoints](02-api-reference/09-all-endpoints.md)

### 03 — Code examples
- [cURL](03-code-examples/01-curl-examples.md)
- [Python](03-code-examples/02-python-examples.md)
- [JavaScript](03-code-examples/03-javascript-examples.md)
- [TypeScript](03-code-examples/04-typescript-examples.md)
- [Rerank example](03-code-examples/05-rerank-example.md)
- [Multimodal example](03-code-examples/06-multimodal-example.md)

### 04 — Integrations
- [RAG pipeline](04-integrations/01-rag-pipeline.md)
- [Vector databases](04-integrations/02-vector-databases.md)
- [LangChain & LlamaIndex](04-integrations/03-langchain-llamaindex.md)
- [Anthropic Claude RAG](04-integrations/04-anthropic-claude-rag.md)
- [MCP server integration](04-integrations/05-mcp-server-integration.md)

### 05 — Production patterns
- [Cost & quantization](05-production-patterns/01-cost-and-quantization.md)
- [Rate limits & batching](05-production-patterns/02-rate-limits-and-batching.md)
- [Chunking strategies](05-production-patterns/03-chunking-strategies.md)
- [Evaluating retrieval](05-production-patterns/04-evaluating-retrieval.md)

### 06 — Recipes
- [Semantic search](06-recipes/01-semantic-search.md)
- [RAG with rerank](06-recipes/02-rag-with-rerank.md)
- [Code search](06-recipes/03-code-search.md)
- [Multimodal search](06-recipes/04-multimodal-search.md)
- [Contextual chunk retrieval](06-recipes/05-contextual-chunk-retrieval.md)

### 07 — Reference
- [Glossary](07-reference/01-glossary.md)
- [FAQ](07-reference/02-faq.md)
- [Troubleshooting](07-reference/03-troubleshooting.md)
- [Model cheatsheet](07-reference/04-model-cheatsheet.md)
- [Links & resources](07-reference/05-links-and-resources.md)

---

## At a glance

| Item | Value |
|------|-------|
| Base URL | `https://api.voyageai.com/v1` |
| Auth header | `Authorization: Bearer $VOYAGE_API_KEY` |
| Key prefix | `pa-` |
| Default embedding model | `voyage-3.5` (best general: `voyage-4-large`) |
| Endpoints | `/embeddings`, `/rerank`, `/contextualizedembeddings`, `/multimodalembeddings` |
| Official Python SDK | `pip install voyageai` |
| Dashboard | [dashboard.voyageai.com](https://dashboard.voyageai.com) |
| Official docs | [docs.voyageai.com](https://docs.voyageai.com) |

> All examples in this documentation use the `VOYAGE_API_KEY` environment variable. Never hard-code a real key in source, commits, or client-side code.
