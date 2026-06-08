# Reference — Models

How Voyage AI model ids work, what each is for, dimensions, and how to choose.

---

## Default models

| Use | Default id | Tool |
|-----|-----------|------|
| Text embeddings | `voyage-3.5` | `voyage_embed` |
| Reranking | `rerank-2.5` | `voyage_rerank` |
| Contextualized chunks | `voyage-context-3` | `voyage_contextualized_embed` |
| Multimodal (text+image) | `voyage-multimodal-3` | `voyage_multimodal_embed` |

The MCP server defaults `voyage_embed` to `voyage-3.5`, `voyage_rerank` to `rerank-2.5`, `voyage_contextualized_embed` to `voyage-context-3`, and `voyage_multimodal_embed` to `voyage-multimodal-3`. Override per call with the `model` argument.

---

## Embedding models

> Confirm exact, current ids and prices with <https://docs.voyageai.com>.

| Model | Best for | Notes |
|-------|----------|-------|
| `voyage-3.5` | General text (default) | 1024-dim by default; balanced quality/cost |
| `voyage-4-large` | Top-quality general text | Recommended best general-purpose |
| `voyage-4` / `voyage-4-lite` | General text, cost tiers | Lite is cheapest current tier |
| `voyage-code-3` | Source code retrieval | Code-tuned |
| `voyage-finance-2` | Finance documents | Domain-tuned |
| `voyage-law-2` | Legal documents | Domain-tuned |
| `voyage-3-large` / `voyage-3` | Earlier general models | Still accessible |

> Live-verified: `voyage-3.5` → 1024-dim; `voyage-3-large` with `output_dimension: 256` → 256-dim; `voyage-4-large` works.

---

## Rerank models

| Model | Notes |
|-------|-------|
| `rerank-2.5` | Default reranker; ~32k token context |
| `rerank-2.5-lite` | Lower cost; ~32k token context |

Legacy: `rerank-2`, `rerank-2-lite`, `rerank-1`. Prefer the `2.5` line.

---

## Dimensions (Matryoshka)

Many models support multiple `output_dimension` values via Matryoshka representation: `256`, `512`, `1024` (default for most), `2048`.

- **Smaller dimensions** → less storage, faster nearest-neighbor search, slightly lower quality.
- **Larger dimensions** → highest quality, more storage.
- Pick once and **use the same dimension for indexing and querying**.

---

## Output dtypes (quantization)

`output_dtype` controls vector precision: `float` (default), `int8`, `uint8`, `binary`, `ubinary`.

- Quantized dtypes (`int8`/`binary`) drastically cut storage and speed up search at scale.
- Supported on a subset of models (e.g. `voyage-4-large`, `voyage-4`, `voyage-4-lite`, `voyage-3-large`, `voyage-3.5`, `voyage-3.5-lite`, `voyage-code-3`). Confirm before relying on it.

---

## Choosing

| Need | Pick |
|------|------|
| General text retrieval | `voyage-3.5` (default), `voyage-4-large` (quality) |
| Cheapest text tier | `voyage-4-lite` |
| Code | `voyage-code-3` |
| Finance / legal | `voyage-finance-2` / `voyage-law-2` |
| Reranking | `rerank-2.5` (or `rerank-2.5-lite`) |
| Long-document chunks | `voyage-context-3` |
| Text + images | `voyage-multimodal-3` |

See [best-practices.md](best-practices.md) and [parameters.md](parameters.md).

> Verification needed: confirm current ids, dimensions, and pricing with <https://docs.voyageai.com>.
