# FAQ

> Frequently asked questions about the Voyage AI API.

## General

**What is Voyage AI?**
A provider of state-of-the-art embedding and reranking models for retrieval (search, RAG, classification). It's Anthropic's recommended embedding provider and is part of MongoDB.

**Does Voyage generate text / answer questions?**
No. Voyage produces vectors and relevance scores. Pair it with an LLM like Claude for generation.

**What's the base URL?**
`https://api.voyageai.com/v1`.

**Is there a `GET /models` endpoint?**
No. Models are documented (see [Models overview](../00-overview/04-models-overview.md)), not listed via the API.

## Keys & auth

**Where do I get an API key?**
[dashboard.voyageai.com](https://dashboard.voyageai.com). Keys are prefixed `pa-`.

**How do I authenticate?**
`Authorization: Bearer $VOYAGE_API_KEY` on every request.

## Models & parameters

**Which model should I use?**
Start with `voyage-3.5`. For best quality use `voyage-4-large`; for scale/cost use `voyage-4-lite` / `voyage-3.5-lite`; for code `voyage-code-3`.

**What's the default dimension?**
1024. Matryoshka models also support 256, 512, and 2048 via `output_dimension`.

**When do I set `input_type`?**
`document` when indexing, `query` when searching. Omit it for symmetric tasks (clustering, dedup, classification). See [input_type & prompts](../02-api-reference/05-input-type-and-prompts.md).

**Are vectors made with different `input_type` comparable?**
Yes. The prompt only optimizes geometry for retrieval; vectors stay in the same space.

**What is quantization good for?**
Smaller, faster vectors. `int8` is ~1/4 the size with minimal quality loss; `binary` is ~1/32 the size — great for a first-pass recall stage followed by reranking.

## Limits

**How long can an input be?**
Up to the model's context (commonly 32K tokens). Over-length inputs are truncated (default) or rejected (`truncation: false`).

**How many texts per request?**
Up to 1,000, subject to a total-token cap. Batch ~128 for safety.

## Reranking

**When should I rerank?**
After vector search, to precisely reorder the top candidates. It typically improves answer quality in RAG.

**How is reranking billed?**
By tokens in the query plus every document — so cap candidate counts.

## Multimodal & contextualized

**Can I search images with text?**
Yes — `voyage-multimodal-3` embeds text and images into one shared space.

**What are contextualized embeddings?**
`voyage-context-3` embeds each chunk with awareness of its sibling chunks, improving long-document retrieval. See [Contextualized embeddings](../02-api-reference/03-contextualized-embeddings.md).

## Cost

**Is there a free tier?**
Yes — most current models include 200M free tokens (50M for older `-2` domain models).

**How can I save money?**
Cheaper models, caching, batching, the Batch API (~33% off), and quantization for storage. See [Cost & quantization](../05-production-patterns/01-cost-and-quantization.md).

## Integrations

**Is there an official SDK?**
Yes for Python (`pip install voyageai`). For JS/TS use plain `fetch` against the REST API.

**Does it work with LangChain / LlamaIndex / vector DBs?**
Yes — official integrations exist. See [LangChain & LlamaIndex](../04-integrations/03-langchain-llamaindex.md) and [Vector databases](../04-integrations/02-vector-databases.md).

**Is there an MCP server?**
Yes — `voyage-mcp` with five tools. See [MCP server integration](../04-integrations/05-mcp-server-integration.md).

## Related

- [Troubleshooting](03-troubleshooting.md)
- [Model cheatsheet](04-model-cheatsheet.md)
