# Models Overview

> Every Voyage model, what it's for, its context length, dimensions, and price — text embeddings, rerankers, contextualized, and multimodal.

Voyage models fall into four families. Pick by **task** first, then by the quality/cost tradeoff.

## Text embedding models

| Model | Best for | Context | Default dim | Dims available | Price /1M tok | Free tokens |
|-------|----------|---------|-------------|----------------|---------------|-------------|
| `voyage-4-large` | Best general & multilingual quality | 32K | 1024 | 256/512/1024/2048 | $0.12 | 200M |
| `voyage-4` | Balanced quality/cost | 32K | 1024 | 256/512/1024/2048 | $0.06 | 200M |
| `voyage-4-lite` | Lowest latency & cost | 32K | 1024 | 256/512/1024/2048 | $0.02 | 200M |
| `voyage-3.5` | Strong general workhorse | 32K | 1024 | 256/512/1024/2048 | $0.06 | — |
| `voyage-3.5-lite` | Cheap, fast general | 32K | 1024 | 256/512/1024/2048 | $0.02 | — |
| `voyage-3-large` | Previous flagship | 32K | 1024 | 256/512/1024/2048 | $0.18 | — |
| `voyage-code-3` | Source code retrieval | 32K | 1024 | 256/512/1024/2048 | $0.18 | 200M |
| `voyage-finance-2` | Financial text | 32K | 1024 | 1024 | $0.12 | 50M |
| `voyage-law-2` | Legal text | 16K | 1024 | 1024 | $0.12 | 50M |
| `voyage-code-2` | Code (legacy) | 16K | 1536 | 1536 | $0.12 | 50M |

> **Note:** Matryoshka support (multiple `output_dimension` values) and quantization (`output_dtype`) are available on the `voyage-4` series, `voyage-3.5`/`3.5-lite`, `voyage-3-large`, `voyage-code-3`, and `voyage-context-3`. Older `-2` models output a fixed dimension at float precision.

## Reranker models

| Model | Best for | Context (query) | Price /1M tok | Free tokens |
|-------|----------|-----------------|---------------|-------------|
| `rerank-2.5` | Best reranking quality + instruction following | 32K | $0.05 | 200M |
| `rerank-2.5-lite` | Low-latency reranking | 32K | $0.02 | 200M |
| `rerank-2` | Previous quality reranker | 16K | $0.05 | — |
| `rerank-2-lite` | Previous latency reranker | 8K | $0.02 | — |

Rerankers process the query and each document **jointly** (a cross-encoder), so they are slower but far more precise than vector similarity. See [Rerank API](../02-api-reference/02-rerank.md).

## Contextualized chunk embeddings

| Model | Best for | Context | Default dim | Dims available | Price /1M tok | Free tokens |
|-------|----------|---------|-------------|----------------|---------------|-------------|
| `voyage-context-3` | Long docs split into chunks | 32K | 1024 | 256/512/1024/2048 | $0.18 | 200M |

Each chunk is embedded with awareness of the other chunks in the same document, recovering context lost during chunking. See [Contextualized embeddings](../02-api-reference/03-contextualized-embeddings.md).

## Multimodal embedding models

| Model | Best for | Context | Dim | Text price | Image price | Free allowance |
|-------|----------|---------|-----|-----------|-------------|----------------|
| `voyage-multimodal-3.5` | Latest text + image embeddings | 32K | 1024 | $0.12/1M tok | $0.60/1B px | 200M tok + 150B px |
| `voyage-multimodal-3` | Text + image embeddings | 32K | 1024 | $0.12/1M tok | $0.60/1B px | 200M tok + 150B px |

Images are billed by pixels (≈ every 560 pixels counts as 1 token internally). See [Multimodal embeddings](../02-api-reference/04-multimodal-embeddings.md).

## Domain models — when to use them

- **`voyage-code-3`** beats general models on code search, retrieval over repositories, and docstring matching.
- **`voyage-finance-2`** for filings, earnings calls, research notes.
- **`voyage-law-2`** for contracts, case law, statutes.

If your corpus is general or mixed, start with **`voyage-3.5`** and upgrade to **`voyage-4-large`** if you need maximum recall.

## Picking a default

| Situation | Recommendation |
|-----------|----------------|
| You just want something good | `voyage-3.5` |
| Maximum quality, multilingual | `voyage-4-large` |
| Tight budget / huge corpus | `voyage-4-lite` or `voyage-3.5-lite` |
| Reranking on top of search | add `rerank-2.5` |
| Documents are long & chunked | `voyage-context-3` |
| Code | `voyage-code-3` |
| Images involved | `voyage-multimodal-3` |

> **Warning:** Once you index a corpus with a given model + `output_dimension` + `input_type` convention, you must query with **the same** settings. Changing models means re-embedding everything. See [input_type & prompts](../02-api-reference/05-input-type-and-prompts.md).

Prices verified against [docs.voyageai.com/docs/pricing](https://docs.voyageai.com/docs/pricing). Always confirm current numbers there.
