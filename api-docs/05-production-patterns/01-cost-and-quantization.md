# Cost & Quantization

> Cut storage and search cost without re-paying for embeddings: choose dimensions, quantize, cache, and batch.

## Two different costs

| Cost | What drives it | How to reduce |
|------|----------------|---------------|
| **Embedding API** | Input tokens | Cheaper model, caching, batching, Batch API |
| **Storage + search** | Vector size (dim × bytes/value) | Lower `output_dimension`, quantize `output_dtype` |

> **Note:** `output_dimension` and `output_dtype` do **not** lower your embedding API bill — the API charges by input tokens regardless of output size. They lower your **vector DB** cost.

## API cost levers

### 1. Pick the right model tier

| Model | $/1M tok | Relative |
|-------|----------|----------|
| `voyage-4-large` | $0.12 | flagship |
| `voyage-3.5` | $0.06 | 1/2 |
| `voyage-3.5-lite` / `voyage-4-lite` | $0.02 | 1/6 |

For huge corpora, `*-lite` models often give 95%+ of the quality at a third of the cost.

### 2. Cache embeddings

Never re-embed unchanged text. Key by a hash of `(text, model, input_type, output_dimension, output_dtype)`.

```python
import hashlib, json

def cache_key(text, **opts):
    return hashlib.sha256((text + json.dumps(opts, sort_keys=True)).encode()).hexdigest()
```

### 3. Batch & use the Batch API

Batching ≤1,000 texts/request removes per-request overhead. For one-time bulk indexing, the **Batch API** is ~33% cheaper. See [Rate limits & batching](02-rate-limits-and-batching.md).

## Storage cost levers (quantization + Matryoshka)

| Config | Bytes/vector | vs 1024-float | Quality |
|--------|--------------|----------------|---------|
| 1024 × float | 4096 | 1x | best |
| 1024 × int8 | 1024 | 1/4 | ~best |
| 512 × int8 | 512 | 1/8 | very good |
| 1024 × binary | 128 | 1/32 | good (recall stage) |
| 512 × binary | 64 | 1/64 | first-pass only |

### Example: 100M vectors

| Config | Total storage |
|--------|---------------|
| 1024 × float | ~410 GB |
| 512 × int8 | ~51 GB |
| 1024 × binary | ~13 GB |

The savings translate directly into lower vector-DB memory/disk and faster ANN search.

## The "binary recall + float/rerank precision" pattern

1. Store **binary** embeddings (1/32 size) for a fast Hamming first pass over the whole corpus.
2. Take the top ~200 and **rerank** them with `rerank-2.5` (or rescore with float vectors).

This gives near-float quality at a fraction of the memory. See [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md).

## Cost estimation snippet

```python
def estimate(tokens, price_per_million):
    return tokens / 1_000_000 * price_per_million

print(estimate(50_000_000, 0.06))  # 50M tokens on voyage-3.5 -> $3.00
```

## Checklist

- [ ] Cheapest model that meets quality (`*-lite` for scale).
- [ ] Cache embeddings; re-embed only on change.
- [ ] Batch inputs; use Batch API for bulk.
- [ ] Quantize (`int8`/`binary`) + reduce dimension for storage.
- [ ] Cap reranker candidate counts.
- [ ] Measure quality after each change ([Evaluating retrieval](04-evaluating-retrieval.md)).

## Related

- [Pricing & free tier](../01-getting-started/05-pricing-and-free-tier.md)
- [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md)
