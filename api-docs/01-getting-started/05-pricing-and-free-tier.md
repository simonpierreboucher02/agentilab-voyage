# Pricing & Free Tier

> Voyage is usage-based and billed per token (per pixel for images). Current models include a large free allowance; the Batch API is ~33% cheaper.

## How billing works

- You pay for the **tokens** in your inputs (queries + documents).
- The billable count is returned as `usage.total_tokens` on every response.
- Images in multimodal requests are billed by **pixels** (≈ 560 pixels per token internally).
- Charges hit the account that owns the API key.

## Text embedding pricing

| Model | Price /1M tokens | Free tokens |
|-------|------------------|-------------|
| `voyage-4-large` | $0.12 | 200M |
| `voyage-4` | $0.06 | 200M |
| `voyage-4-lite` | $0.02 | 200M |
| `voyage-context-3` | $0.18 | 200M |
| `voyage-code-3` | $0.18 | 200M |
| `voyage-3-large` | $0.18 | — |
| `voyage-3.5` | $0.06 | — |
| `voyage-3.5-lite` | $0.02 | — |
| `voyage-finance-2` | $0.12 | 50M |
| `voyage-law-2` | $0.12 | 50M |
| `voyage-code-2` | $0.12 | 50M |

## Reranker pricing

| Model | Price /1M tokens | Free tokens |
|-------|------------------|-------------|
| `rerank-2.5` | $0.05 | 200M |
| `rerank-2.5-lite` | $0.02 | 200M |
| `rerank-2` | $0.05 | — |
| `rerank-2-lite` | $0.02 | — |

> **Note:** Reranker token counts include the query *and every document*, so reranking 100 long candidates can cost more than the original embedding search. Use `rerank-2.5-lite` or cap candidate count to control cost.

## Multimodal pricing

| Model | Text /1M tok | Image /1B px | Free allowance |
|-------|--------------|--------------|----------------|
| `voyage-multimodal-3.5` | $0.12 | $0.60 | 200M tok + 150B px |
| `voyage-multimodal-3` | $0.12 | $0.60 | 200M tok + 150B px |

## Free tier

Every account gets a free token allowance per model (200M for most current models; 50M for the older `-2` domain models). This is plenty to prototype, evaluate, and even run small production workloads. Add a payment method to continue past the free allowance.

## Batch API discount

The Batch API processes many requests asynchronously (≈12-hour window) at a **~33% discount** versus the synchronous endpoints. Ideal for one-time bulk indexing of a large corpus where latency doesn't matter.

## Estimating cost

```
cost = (total_tokens / 1_000_000) * price_per_million
```

Example: embedding 10M tokens with `voyage-3.5` ($0.06/1M):

```
10,000,000 / 1,000,000 * $0.06 = $0.60
```

Quantization and lower dimensions reduce **storage and search** cost (in your vector DB), not the embedding API cost — the API charges for input tokens regardless of output size. See [Cost & quantization](../05-production-patterns/01-cost-and-quantization.md).

## Tips to cut cost

| Tip | Effect |
|-----|--------|
| Batch inputs into one request | Fewer round-trips, same token cost, less overhead |
| Use `voyage-3.5-lite` / `voyage-4-lite` | 1/3 to 1/6 the price of flagships |
| Cache embeddings | Never re-embed unchanged text |
| Use the Batch API for bulk indexing | ~33% off |
| Lower `output_dimension` / quantize | Cheaper storage & faster search downstream |
| Cap reranker candidate count | Reranking bills query + all docs |

Always verify current numbers at [docs.voyageai.com/docs/pricing](https://docs.voyageai.com/docs/pricing).

## Next steps

- [Cost & quantization](../05-production-patterns/01-cost-and-quantization.md)
- [Rate limits & batching](../05-production-patterns/02-rate-limits-and-batching.md)
