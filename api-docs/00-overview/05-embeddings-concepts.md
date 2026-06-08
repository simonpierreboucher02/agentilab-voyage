# Embeddings Concepts

> The mental model behind Voyage: vectors, similarity, input types, dimensions, quantization, and Matryoshka embeddings.

## What is an embedding?

An **embedding** is a fixed-length list of numbers (a vector) that represents the *meaning* of a piece of text or an image. Texts with similar meaning map to vectors that are close together; unrelated texts map far apart.

```
"a small dog"   ->  [0.021, -0.013, 0.087, ...]   (1024 numbers)
"a tiny puppy"  ->  [0.019, -0.011, 0.090, ...]   (very close)
"quarterly tax" ->  [-0.140, 0.220, -0.005, ...]  (far away)
```

A Voyage embedding is a **dense** vector — every dimension carries information, unlike sparse keyword vectors.

## Measuring similarity

To compare two embeddings you compute a similarity (or distance) score:

| Metric | Range | Notes |
|--------|-------|-------|
| **Cosine similarity** | -1 to 1 | Most common; measures angle, ignores magnitude. |
| **Dot product** | unbounded | Equals cosine when vectors are normalized. |
| **Euclidean (L2) distance** | 0 to ∞ | Smaller = more similar. |

> **Note:** Voyage embeddings are **normalized to unit length**, so cosine similarity and dot product give identical rankings. Pick whichever your vector DB optimizes.

```python
import numpy as np

def cosine(a, b):
    a, b = np.array(a), np.array(b)
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))
```

## input_type: query vs document

Retrieval is **asymmetric**: a short query and a long document play different roles. Voyage lets you tell the model which side you're embedding via `input_type`:

| Value | Use when | Effect |
|-------|----------|--------|
| `"document"` | Embedding items you store/index | Prepends a document-side retrieval prompt |
| `"query"` | Embedding the user's search string | Prepends a query-side retrieval prompt |
| *(omitted)* | Symmetric tasks (clustering, dedup, classification) | No prompt added |

Using the right `input_type` measurably improves retrieval quality. **Index with `"document"`, search with `"query"`.** Vectors made with different `input_type` values are still comparable. See [input_type & prompts](../02-api-reference/05-input-type-and-prompts.md).

## Dimensions (Matryoshka)

The **dimension** is how many numbers are in each vector. Higher dimensions can encode more nuance but cost more storage and compute.

Voyage's newer models are trained with **Matryoshka representation learning**: a single model can emit 256, 512, 1024 (default), or 2048-dimensional vectors, and the shorter vectors are *truncations* of the longer ones that still retain most of the quality.

```json
{ "model": "voyage-3-large", "input": "...", "output_dimension": 256 }
```

| Dimension | Relative storage | Typical quality | When to use |
|-----------|------------------|-----------------|-------------|
| 256 | 1x | Good | Huge corpora, tight budgets |
| 512 | 2x | Better | Balanced |
| 1024 | 4x | Best (default) | Default choice |
| 2048 | 8x | Marginally best | Maximum recall |

## Quantization (output_dtype)

By default each number is a 32-bit `float`. **Quantization** stores each number in fewer bits, slashing storage and speeding up search at a small quality cost.

| `output_dtype` | Bits/value | Storage vs float | Notes |
|----------------|-----------|------------------|-------|
| `float` | 32 | 1x (default) | Full precision |
| `int8` | 8 | 1/4 | Signed 8-bit |
| `uint8` | 8 | 1/4 | Unsigned 8-bit |
| `binary` | 1 | 1/32 | Signed bit-packed |
| `ubinary` | 1 | 1/32 | Unsigned bit-packed |

Combine Matryoshka + quantization for dramatic savings: e.g. `output_dimension: 512` + `output_dtype: int8` is **16× smaller** than 1024-dim float, with modest quality loss. Use binary embeddings with Hamming distance for billion-scale search. See [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md).

## Tokens

Models charge by **tokens** — roughly 0.75 words / 4 characters of English each. Each model has a max **context length** (e.g. 32K tokens). Inputs longer than the context are truncated (if `truncation: true`, the default) or rejected. See [Tokenization & limits](../02-api-reference/07-tokenization-and-limits.md).

## Putting it together

```python
import voyageai
vo = voyageai.Client()

# Index documents
docs = ["Voyage builds embeddings.", "Claude writes answers."]
doc_vecs = vo.embed(docs, model="voyage-3.5", input_type="document").embeddings

# Search
q = vo.embed(["who makes embeddings?"], model="voyage-3.5", input_type="query").embeddings[0]

import numpy as np
scores = [float(np.dot(q, d)) for d in doc_vecs]
best = int(np.argmax(scores))
print(docs[best])  # -> "Voyage builds embeddings."
```

## Next steps

- [Embeddings API reference](../02-api-reference/01-embeddings.md)
- [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md)
- [Semantic search recipe](../06-recipes/01-semantic-search.md)
