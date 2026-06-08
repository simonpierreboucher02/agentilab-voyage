# What is Voyage AI?

> Voyage AI builds state-of-the-art **embedding** and **reranking** models for retrieval — the foundation of semantic search and RAG. It is **Anthropic's recommended embedding provider** and is now part of MongoDB.

## The one-sentence version

Voyage AI turns text (and images) into **dense numeric vectors** that capture meaning, so that "find the most relevant document" becomes "find the nearest vector." It also provides **rerankers** that take a query and a set of candidate documents and return precise relevance scores.

## What Voyage is — and is not

| Voyage **is** | Voyage **is not** |
|---------------|-------------------|
| An embeddings + reranking (retrieval) API | A chat / text-generation API |
| The "memory and search" layer of an AI app | The "reasoning and writing" layer |
| A drop-in pairing with Claude for RAG | A replacement for an LLM |
| Tuned for similarity, search, classification, clustering | A model you prompt for answers |

In a typical stack, **Voyage handles retrieval** (which documents are relevant?) and **Claude handles generation** (write the answer using those documents). The two are complementary.

## Model families

| Family | Endpoint | What it does |
|--------|----------|--------------|
| **Text embeddings** | `POST /v1/embeddings` | Convert one or many strings into vectors. General (`voyage-4-large`, `voyage-3.5`) and domain models (`voyage-code-3`, `voyage-finance-2`, `voyage-law-2`). |
| **Rerankers** | `POST /v1/rerank` | Score a query against candidate documents with a cross-encoder for top-tier precision (`rerank-2.5`, `rerank-2.5-lite`). |
| **Contextualized embeddings** | `POST /v1/contextualizedembeddings` | Embed document chunks *with awareness of surrounding chunks* (`voyage-context-3`). |
| **Multimodal embeddings** | `POST /v1/multimodalembeddings` | Embed interleaved text + images into one shared space (`voyage-multimodal-3`). |

## Why Anthropic recommends Voyage

Anthropic does not train its own embedding models. In its official documentation it points developers to **Voyage AI** as the recommended provider for embeddings powering Claude-based RAG. The pairing is natural:

- **Voyage** finds the most relevant context from your knowledge base.
- **Claude** reads that context and produces a grounded, accurate answer.

See [Anthropic Claude RAG](../04-integrations/04-anthropic-claude-rag.md) for an end-to-end pipeline.

## Where Voyage fits in the retrieval pipeline

```mermaid
flowchart LR
    A[Documents] -->|/embeddings| B[(Vector DB)]
    Q[User query] -->|/embeddings| C[Query vector]
    C -->|ANN search| B
    B --> D[Top-k candidates]
    D -->|/rerank| E[Reordered top-n]
    E --> F[Claude generates answer]
```

1. **Index**: embed your documents once and store the vectors.
2. **Retrieve**: embed the query, find nearest neighbors in the vector DB.
3. **Rerank** *(optional but recommended)*: use `rerank-2.5` to precisely reorder the candidates.
4. **Generate**: pass the best passages to Claude.

## Key strengths

- **Accuracy**: Voyage models lead public retrieval benchmarks across general, multilingual, and code domains.
- **Flexibility**: Matryoshka embeddings let you pick `output_dimension` (256/512/1024/2048); quantization (`int8`, `binary`) cuts storage dramatically.
- **Specialization**: domain models for code, finance, and law outperform general models on their turf.
- **Cost**: 200M free tokens on current models; competitive per-token pricing; Batch API ~33% cheaper.

## Next steps

- [Core use cases](02-core-use-cases.md)
- [Models overview](04-models-overview.md)
- [Embeddings concepts](05-embeddings-concepts.md)
- [Your first embedding](../01-getting-started/03-first-embedding.md)
