# Chunking Strategies

> How to split documents for embedding so retrieval is accurate. Size, overlap, boundaries, and when to use contextualized embeddings.

## Why chunk?

Embedding models have a context limit (e.g. 32K tokens), but more importantly, **smaller, focused chunks retrieve better** than whole documents — a query matches a specific passage, not an entire file. Chunking also keeps your LLM prompt short and relevant.

## Chunk size

| Chunk size (tokens) | Good for | Tradeoff |
|---------------------|----------|----------|
| 128–256 | Precise QA, FAQs | May lose context |
| 256–512 | General RAG (sweet spot) | Balanced |
| 512–1024 | Narrative/long-form | Less precise matches |
| >1024 | Rarely needed | Dilutes the embedding |

A common default: **~512 tokens with ~10–15% overlap.**

## Overlap

Overlapping chunks prevent answers from being split across a boundary.

```python
def chunk_words(text, size=400, overlap=60):
    words = text.split()
    step = size - overlap
    return [" ".join(words[i:i+size]) for i in range(0, len(words), step)]
```

> **Note:** Overlap costs extra tokens to embed and store. 10–20% is usually enough.

## Respect natural boundaries

Split on structure, not blindly on token count, to keep ideas intact:

1. By heading / section.
2. By paragraph.
3. By sentence (merge until you reach target size).
4. Hard token cap as a fallback.

```python
import re

def split_paragraphs(text):
    return [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
```

For code, split by function/class (use `voyage-code-3`). For markdown, split by heading.

## Add document context to chunks

A chunk like *"It grew 12%"* is ambiguous alone. Two fixes:

### A) Prepend a short header

```python
def contextualize(chunk, title, section):
    return f"{title} — {section}\n\n{chunk}"
```

### B) Use contextualized embeddings (recommended)

`voyage-context-3` embeds each chunk **with awareness of its sibling chunks** automatically — no manual header engineering. See [Contextualized embeddings](../02-api-reference/03-contextualized-embeddings.md).

```python
import voyageai
vo = voyageai.Client()

chunks = chunk_words(long_doc)  # this document's chunks
res = vo.contextualized_embed(inputs=[chunks], model="voyage-context-3", input_type="document")
vectors = res.results[0].embeddings  # one per chunk, context-aware
```

## Store metadata with each chunk

Always keep `{doc_id, chunk_index, title, source}` alongside the vector so you can cite, deduplicate, and reconstruct context.

## Decision guide

| Situation | Strategy |
|-----------|----------|
| Short standalone records | One chunk each, plain `/embeddings` |
| Long articles / reports | Paragraph/heading chunks, ~512 tok, overlap |
| Chunks depend on context | `voyage-context-3` |
| Source code | Function-level chunks, `voyage-code-3` |
| Very long single doc | Chunk + contextualized embeddings |

## Evaluate

Chunking is empirical — measure recall@k and answer quality on your data and adjust. See [Evaluating retrieval](04-evaluating-retrieval.md).

## Related

- [Contextualized embeddings](../02-api-reference/03-contextualized-embeddings.md)
- [Contextual chunk retrieval recipe](../06-recipes/05-contextual-chunk-retrieval.md)
- [Tokenization & limits](../02-api-reference/07-tokenization-and-limits.md)
