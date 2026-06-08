# Recipe: RAG with Rerank

> A production-grade RAG flow: embed → vector search → `rerank-2.5` → generate with Claude. Copy, adapt, ship.

## The flow

```mermaid
flowchart LR
    Q[Question] --> E[Embed query]
    E --> R[Vector search k=20]
    R --> RR[rerank-2.5 top 4]
    RR --> G[Claude answer]
```

## Full script

```python
import numpy as np
import voyageai
import anthropic

vo = voyageai.Client()
claude = anthropic.Anthropic()

# 1) Knowledge base (chunked elsewhere)
KB = [
    "Voyage AI is Anthropic's recommended embedding provider.",
    "rerank-2.5 is a cross-encoder reranker that reorders candidates.",
    "voyage-context-3 embeds chunks with surrounding context.",
    "voyage-code-3 is tuned for source code retrieval.",
    "The Batch API offers a 33% discount for bulk embedding jobs.",
    "Embeddings are normalized, so cosine equals dot product.",
]
KB_VECS = np.array(vo.embed(KB, model="voyage-3.5", input_type="document").embeddings)

# 2) Retrieve
def retrieve(question, k=20):
    q = np.array(vo.embed([question], model="voyage-3.5", input_type="query").embeddings[0])
    order = np.argsort(KB_VECS @ q)[::-1][:k]
    return [KB[i] for i in order]

# 3) Rerank
def rerank(question, candidates, top_n=4):
    res = vo.rerank(query=question, documents=candidates, model="rerank-2.5", top_k=top_n)
    return [candidates[r.index] for r in res.results]

# 4) Generate (grounded)
def answer(question):
    passages = rerank(question, retrieve(question))
    context = "\n".join(f"[{i+1}] {p}" for i, p in enumerate(passages))
    msg = claude.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=400,
        system="Answer ONLY from the numbered context. Cite sources like [1]. If unknown, say you don't know.",
        messages=[{"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"}],
    )
    return msg.content[0].text

print(answer("What discount does the Batch API give?"))
# -> The Batch API offers a 33% discount [5].
```

## Why each stage matters

| Stage | Without it |
|-------|------------|
| Embed + vector search | No semantic recall — keyword-only |
| Rerank | Noisy top-k; LLM gets irrelevant context |
| Grounded prompt | Hallucination risk |
| Citations | Unverifiable answers |

## Tuning knobs

| Knob | Effect |
|------|--------|
| Retrieve k (20→100) | Higher recall, more rerank cost |
| `rerank-2.5` vs `-lite` | Quality vs latency |
| top_n passages (4→8) | More context vs longer prompt |
| `voyage-3.5` → `voyage-4-large` | Better recall on hard queries |

## Cost awareness

> **Warning:** Reranking bills query + all candidate tokens. Retrieving 100 long candidates then reranking can dominate cost. Keep candidates focused (chunked, ~512 tokens) and `rerank-2.5-lite` if budget-bound.

## Measure it

Run the [retrieval evaluation harness](../05-production-patterns/04-evaluating-retrieval.md) with and without rerank to quantify the lift on your data.

## Related

- [RAG pipeline](../04-integrations/01-rag-pipeline.md)
- [Anthropic Claude RAG](../04-integrations/04-anthropic-claude-rag.md)
- [Rerank example](../03-code-examples/05-rerank-example.md)
