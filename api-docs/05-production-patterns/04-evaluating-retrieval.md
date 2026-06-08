# Evaluating Retrieval

> You can't optimize what you don't measure. Build a small labeled set and track recall@k, MRR, and nDCG as you tune models, dimensions, and reranking.

## Build an evaluation set

Collect representative queries and mark the relevant document(s) for each. Even 30–100 labeled queries is enough to make decisions.

```python
eval_set = [
    {"query": "capital of France", "relevant_ids": [0, 2]},
    {"query": "who recommends Voyage", "relevant_ids": [4]},
    # ...
]
```

## Core metrics

| Metric | Question it answers | Range |
|--------|---------------------|-------|
| **Recall@k** | Did we retrieve the relevant docs in the top k? | 0–1 |
| **Precision@k** | What fraction of the top k are relevant? | 0–1 |
| **MRR** | How high is the first relevant result? | 0–1 |
| **nDCG@k** | Ranking quality, weighting higher positions | 0–1 |

## Implementations

```python
def recall_at_k(retrieved_ids, relevant_ids, k):
    top = set(retrieved_ids[:k])
    rel = set(relevant_ids)
    return len(top & rel) / len(rel) if rel else 0.0

def mrr(retrieved_ids, relevant_ids):
    for rank, doc_id in enumerate(retrieved_ids, start=1):
        if doc_id in relevant_ids:
            return 1.0 / rank
    return 0.0

import math
def ndcg_at_k(retrieved_ids, relevant_ids, k):
    dcg = sum(1 / math.log2(i + 2)
              for i, d in enumerate(retrieved_ids[:k]) if d in relevant_ids)
    ideal = sum(1 / math.log2(i + 2) for i in range(min(len(relevant_ids), k)))
    return dcg / ideal if ideal else 0.0
```

## A reusable harness

```python
import numpy as np, voyageai
vo = voyageai.Client()

def evaluate(corpus, eval_set, model="voyage-3.5", k=5, use_rerank=False):
    doc_vecs = np.array(vo.embed(corpus, model=model, input_type="document").embeddings)
    recalls, mrrs = [], []
    for ex in eval_set:
        q = np.array(vo.embed([ex["query"]], model=model, input_type="query").embeddings[0])
        order = list(np.argsort(doc_vecs @ q)[::-1][:max(k, 20)])
        if use_rerank:
            cand = [corpus[i] for i in order]
            rr = vo.rerank(query=ex["query"], documents=cand, model="rerank-2.5", top_k=k)
            order = [order[r.index] for r in rr.results]
        recalls.append(recall_at_k(order, ex["relevant_ids"], k))
        mrrs.append(mrr(order, ex["relevant_ids"]))
    return {"recall@k": np.mean(recalls), "mrr": np.mean(mrrs)}

print(evaluate(corpus, eval_set, use_rerank=False))
print(evaluate(corpus, eval_set, use_rerank=True))  # expect higher numbers
```

## What to compare

| Variable | Try |
|----------|-----|
| Model | `voyage-3.5` vs `voyage-4-large` vs `voyage-code-3` |
| Reranking | with/without `rerank-2.5` |
| Dimension | 1024 vs 512 vs 256 |
| Dtype | float vs int8 vs binary |
| Chunk size | 256 vs 512 vs 1024 |
| input_type | correct vs omitted |

Change **one variable at a time** and keep a results table.

## Expected effects

- Adding `rerank-2.5` usually lifts recall@k / nDCG noticeably.
- Dropping to int8 typically costs little; binary costs more (offset with reranking).
- `voyage-4-large` > `voyage-3.5` on hard/multilingual queries.

## End-to-end (RAG) eval

Beyond retrieval, measure the final answer: faithfulness (grounded in context), answer correctness, and citation accuracy. Tools like RAGAS or a small LLM-as-judge harness work well with the Voyage + Claude stack.

## Related

- [RAG with rerank recipe](../06-recipes/02-rag-with-rerank.md)
- [Cost & quantization](01-cost-and-quantization.md)
- [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md)
