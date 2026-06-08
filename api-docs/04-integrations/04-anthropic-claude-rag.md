# Anthropic Claude RAG

> Voyage is Anthropic's recommended embedding provider. This is the canonical pairing: **Voyage retrieves, Claude generates.**

## Why this combination

Anthropic does not train embedding models; its documentation points developers to **Voyage AI** for embeddings powering Claude-based RAG. The division of labor:

| Role | Provider | Job |
|------|----------|-----|
| Retrieval | **Voyage** | Find the most relevant context |
| Generation | **Claude** | Write a grounded, accurate answer |

## End-to-end example

```bash
pip install voyageai anthropic numpy
export VOYAGE_API_KEY="pa-..."
export ANTHROPIC_API_KEY="sk-ant-..."
```

```python
import numpy as np
import voyageai
import anthropic

vo = voyageai.Client()
claude = anthropic.Anthropic()

# --- Knowledge base ---
KB = [
    "Voyage AI is Anthropic's recommended embedding provider.",
    "Claude is a family of large language models by Anthropic.",
    "rerank-2.5 is a cross-encoder that reorders retrieved candidates.",
    "voyage-context-3 embeds chunks with surrounding context.",
]
kb_vecs = np.array(vo.embed(KB, model="voyage-3.5", input_type="document").embeddings)

def retrieve(question, k=10):
    q = np.array(vo.embed([question], model="voyage-3.5", input_type="query").embeddings[0])
    order = np.argsort(kb_vecs @ q)[::-1][:k]
    return [KB[i] for i in order]

def rerank(question, candidates, top_n=3):
    res = vo.rerank(query=question, documents=candidates, model="rerank-2.5", top_k=top_n)
    return [candidates[r.index] for r in res.results]

def ask(question):
    passages = rerank(question, retrieve(question))
    context = "\n".join(f"- {p}" for p in passages)
    msg = claude.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=400,
        system="Answer ONLY from the provided context. If unknown, say so.",
        messages=[{
            "role": "user",
            "content": f"Context:\n{context}\n\nQuestion: {question}",
        }],
    )
    return msg.content[0].text

print(ask("Who recommends Voyage for embeddings?"))
# -> Anthropic recommends Voyage AI as its embedding provider.
```

## Grounding best practices

| Practice | Why |
|----------|-----|
| Use `input_type` correctly | `document` to index, `query` to search |
| Rerank before sending to Claude | Fewer, higher-quality passages = better answers, lower token cost |
| Add a strict system prompt | "Answer only from context" reduces hallucination |
| Cite passages | Number passages and ask Claude to cite `[n]` |
| Cap context size | Send 3–8 passages, not 50 |

## Prompt caching with Claude

If your context (e.g. a large fixed knowledge snippet) repeats across requests, use Claude **prompt caching** to cut cost and latency on the generation side, while Voyage handles retrieval. See Anthropic's caching docs.

## Multimodal RAG

For documents with figures, embed pages with `voyage-multimodal-3` and pass retrieved page images/text to a vision-capable Claude model. See [Multimodal search recipe](../06-recipes/04-multimodal-search.md).

## Related

- [RAG pipeline](01-rag-pipeline.md)
- [RAG with rerank recipe](../06-recipes/02-rag-with-rerank.md)
- [MCP server integration](05-mcp-server-integration.md)
