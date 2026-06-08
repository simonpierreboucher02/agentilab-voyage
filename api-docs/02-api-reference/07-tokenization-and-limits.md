# Tokenization & Limits

> How Voyage counts tokens, the per-model context lengths, batch limits, and how truncation behaves.

## What is a token?

Models process **tokens**, not characters or words. As a rough guide for English:

- 1 token ≈ 4 characters ≈ 0.75 words.
- 1,000 tokens ≈ 750 words.

Billing and limits are all expressed in tokens. The exact count for a request is returned as `usage.total_tokens`.

## Context length per model

| Model | Max tokens per input |
|-------|----------------------|
| `voyage-4-large` / `voyage-4` / `voyage-4-lite` | 32,000 |
| `voyage-3.5` / `voyage-3.5-lite` / `voyage-3-large` | 32,000 |
| `voyage-code-3` | 32,000 |
| `voyage-finance-2` | 32,000 |
| `voyage-law-2` | 16,000 |
| `voyage-code-2` | 16,000 |
| `voyage-context-3` | 32,000 per chunk |
| `voyage-multimodal-3` / `-3.5` | 32,000 |
| `rerank-2.5` / `rerank-2.5-lite` | 32,000 |
| `rerank-2` | 16,000 |
| `rerank-2-lite` | 8,000 |

## Batch limits

| Endpoint | Max items | Other caps |
|----------|-----------|------------|
| `/embeddings` | 1,000 texts | Total tokens per request capped |
| `/rerank` | 1,000 documents | Query + docs counted |
| `/contextualizedembeddings` | 1,000 documents | ≤16,000 total chunks, ≤120,000 total tokens |
| `/multimodalembeddings` | — | ≤320,000 total tokens across inputs |

> **Note:** Exceeding the per-request total-token cap returns a `400`/`422`. Split very large batches into multiple requests.

## Truncation behavior

The `truncation` parameter (default `true`) controls what happens when a single input exceeds the model's context length:

| `truncation` | Over-length input |
|--------------|-------------------|
| `true` (default) | Silently truncated to the context limit, then embedded |
| `false` | Request fails with a validation error |

```json
{ "model": "voyage-3.5", "input": "...very long...", "truncation": false }
```

> **Warning:** With `truncation: true`, text past the limit is dropped — its meaning is lost from the embedding. For long documents, **chunk** them (see [Chunking strategies](../05-production-patterns/03-chunking-strategies.md)) rather than relying on truncation.

## Counting tokens client-side

The `voyageai` SDK exposes a tokenizer so you can measure before sending:

```python
import voyageai
vo = voyageai.Client()

texts = ["some text", "another piece of text"]
print(vo.count_tokens(texts, model="voyage-3.5"))  # total token count
```

This lets you pre-split inputs, estimate cost, and avoid truncation surprises.

## Multimodal: pixels as tokens

For multimodal requests, images are converted to tokens for billing and limits: roughly **every 560 pixels = 1 token**. A 1-megapixel image ≈ 1,872 tokens. See [Multimodal embeddings](04-multimodal-embeddings.md).

## Practical guidance

| Situation | Do this |
|-----------|---------|
| Long documents | Chunk into ≤512–1024 token pieces; consider `voyage-context-3` |
| Large corpus | Batch ≤1,000 texts/request; use the Batch API for bulk |
| Need exact counts | Use `vo.count_tokens(...)` before sending |
| Must not lose text | Set `truncation: false` and pre-chunk |

## Related

- [Chunking strategies](../05-production-patterns/03-chunking-strategies.md)
- [Pricing & free tier](../01-getting-started/05-pricing-and-free-tier.md)
- [Errors & rate limits](08-errors-and-rate-limits.md)
