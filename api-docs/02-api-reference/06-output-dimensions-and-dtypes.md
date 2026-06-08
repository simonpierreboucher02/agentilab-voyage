# Output Dimensions & Dtypes

> Control vector size with `output_dimension` (Matryoshka) and precision with `output_dtype` (quantization) to trade quality for storage and speed.

## output_dimension (Matryoshka)

Newer Voyage models are trained with **Matryoshka representation learning**: one model can emit vectors of several lengths, and shorter vectors are high-quality truncations of longer ones.

| Value | Storage (float) | Quality | When |
|-------|-----------------|---------|------|
| `256` | 1 KB | Good | Massive corpora, tight budgets |
| `512` | 2 KB | Better | Balanced |
| `1024` | 4 KB | Best (default) | Default choice |
| `2048` | 8 KB | Marginally best | Maximum recall |

```json
{ "model": "voyage-3-large", "input": "...", "output_dimension": 512 }
```

**Supported on:** `voyage-4-large`, `voyage-4`, `voyage-4-lite`, `voyage-3.5`, `voyage-3.5-lite`, `voyage-3-large`, `voyage-code-3`, `voyage-context-3`.

> **Note:** Older `-2` domain models (`voyage-finance-2`, `voyage-law-2`, `voyage-code-2`) emit a fixed dimension and ignore `output_dimension`.

## output_dtype (quantization)

By default each number is a 32-bit `float`. Quantization stores fewer bits per value.

| `output_dtype` | Bits | Size vs float | Range | Distance metric |
|----------------|------|---------------|-------|-----------------|
| `float` | 32 | 1x (default) | real | cosine / dot |
| `int8` | 8 | 1/4 | -128..127 | cosine / dot |
| `uint8` | 8 | 1/4 | 0..255 | cosine / dot |
| `binary` | 1 | 1/32 | bit-packed (signed) | Hamming |
| `ubinary` | 1 | 1/32 | bit-packed (unsigned) | Hamming |

```json
{ "model": "voyage-3.5", "input": "...", "output_dtype": "int8" }
```

> **Note:** For `binary`/`ubinary`, the API returns **bit-packed bytes** — a 1024-dim binary embedding is 128 bytes (`int8` array). Compare with **Hamming distance**, not cosine.

## Combining the two

Stacking Matryoshka + quantization yields dramatic storage savings:

| Config | Bytes per vector | vs 1024-float |
|--------|------------------|---------------|
| 1024 × float | 4096 | 1x |
| 512 × int8 | 512 | 1/8 |
| 1024 × binary | 128 | 1/32 |
| 512 × binary | 64 | 1/64 |

A common high-scale recipe: **binary embeddings for a fast first pass**, then rerank the top candidates with full-precision float (or with `rerank-2.5`). See [Cost & quantization](../05-production-patterns/01-cost-and-quantization.md).

## Quality tradeoffs (rules of thumb)

| Change | Typical quality impact |
|--------|------------------------|
| 1024 → 512 dim | Small drop |
| 1024 → 256 dim | Noticeable but often acceptable |
| float → int8 | Very small drop |
| float → binary | Larger drop; great for first-stage recall + rerank |

Always **measure on your data** — see [Evaluating retrieval](../05-production-patterns/04-evaluating-retrieval.md).

## Examples

### Python — official SDK

```python
import voyageai
vo = voyageai.Client()

r = vo.embed(
    ["compact and quantized"],
    model="voyage-3.5",
    output_dimension=512,
    output_dtype="int8",
)
print(len(r.embeddings[0]))  # 512 integers
```

### cURL — binary embeddings

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"voyage-3.5","input":"binary please","output_dtype":"binary"}'
```

## Consistency warning

> **Warning:** Documents and queries must use the **same** `output_dimension` and `output_dtype`. Mismatched vectors are not comparable. Changing either requires re-embedding your corpus.

## Vector DB support

Most vector databases support int8/binary natively (pgvector `halfvec`/`bit`, Qdrant scalar/binary quantization, etc.). See [Vector databases](../04-integrations/02-vector-databases.md).

## Related

- [Embeddings concepts](../00-overview/05-embeddings-concepts.md)
- [Cost & quantization](../05-production-patterns/01-cost-and-quantization.md)
