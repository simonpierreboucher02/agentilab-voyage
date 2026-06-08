# Model Cheatsheet

> Every Voyage model, its endpoint, context, dimensions, price, and when to use it — at a glance.

## Text embeddings — `POST /v1/embeddings`

| Model | Context | Dim (default/options) | $/1M tok | Free | Use when |
|-------|---------|-----------------------|----------|------|----------|
| `voyage-4-large` | 32K | 1024 / 256·512·2048 | $0.12 | 200M | Best general & multilingual |
| `voyage-4` | 32K | 1024 / 256·512·2048 | $0.06 | 200M | Balanced quality/cost |
| `voyage-4-lite` | 32K | 1024 / 256·512·2048 | $0.02 | 200M | Lowest latency & cost |
| `voyage-3.5` | 32K | 1024 / 256·512·2048 | $0.06 | — | Strong workhorse |
| `voyage-3.5-lite` | 32K | 1024 / 256·512·2048 | $0.02 | — | Cheap & fast |
| `voyage-3-large` | 32K | 1024 / 256·512·2048 | $0.18 | — | Previous flagship |
| `voyage-code-3` | 32K | 1024 / 256·512·2048 | $0.18 | 200M | Source code |
| `voyage-finance-2` | 32K | 1024 | $0.12 | 50M | Financial text |
| `voyage-law-2` | 16K | 1024 | $0.12 | 50M | Legal text |
| `voyage-code-2` | 16K | 1536 | $0.12 | 50M | Code (legacy) |

## Rerankers — `POST /v1/rerank`

| Model | Context | $/1M tok | Free | Use when |
|-------|---------|----------|------|----------|
| `rerank-2.5` | 32K | $0.05 | 200M | Best reranking quality |
| `rerank-2.5-lite` | 32K | $0.02 | 200M | Low-latency reranking |
| `rerank-2` | 16K | $0.05 | — | Previous-gen quality |
| `rerank-2-lite` | 8K | $0.02 | — | Previous-gen latency |

## Contextualized — `POST /v1/contextualizedembeddings`

| Model | Context | Dim | $/1M tok | Free | Use when |
|-------|---------|-----|----------|------|----------|
| `voyage-context-3` | 32K | 1024 / 256·512·2048 | $0.18 | 200M | Long docs split into chunks |

## Multimodal — `POST /v1/multimodalembeddings`

| Model | Context | Dim | Text $/1M | Image $/1B px | Free | Use when |
|-------|---------|-----|-----------|---------------|------|----------|
| `voyage-multimodal-3.5` | 32K | 1024 | $0.12 | $0.60 | 200M tok + 150B px | Latest text+image |
| `voyage-multimodal-3` | 32K | 1024 | $0.12 | $0.60 | 200M tok + 150B px | Text+image |

## Quick picks

| Need | Model |
|------|-------|
| Just works, general | `voyage-3.5` |
| Maximum quality | `voyage-4-large` |
| Cheapest at scale | `voyage-4-lite` / `voyage-3.5-lite` |
| Reorder search results | `rerank-2.5` |
| Long chunked docs | `voyage-context-3` |
| Code | `voyage-code-3` |
| Finance / legal | `voyage-finance-2` / `voyage-law-2` |
| Images + text | `voyage-multimodal-3` |

## Parameter quick reference

| Param | Values | Endpoints |
|-------|--------|-----------|
| `input_type` | `query`, `document`, omit | all |
| `output_dimension` | 256, 512, 1024, 2048 | embeddings, contextualized |
| `output_dtype` | float, int8, uint8, binary, ubinary | embeddings, contextualized |
| `truncation` | true (default), false | embeddings, rerank, contextualized |
| `top_k` | int | rerank |
| `return_documents` | true, false | rerank |

> Prices verified against [docs.voyageai.com/docs/pricing](https://docs.voyageai.com/docs/pricing). Always confirm current values there.

## Related

- [Models overview](../00-overview/04-models-overview.md)
- [All endpoints](../02-api-reference/09-all-endpoints.md)
