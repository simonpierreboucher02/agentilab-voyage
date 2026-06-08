# RAG Pipeline

> A complete retrieval-augmented generation pipeline with Voyage embeddings + reranking, ready to feed any LLM (e.g. Claude).

## Architecture

```mermaid
flowchart TD
    A[Raw documents] --> B[Chunk]
    B --> C[Embed with Voyage<br/>input_type=document]
    C --> D[(Vector store)]
    Q[User question] --> E[Embed with Voyage<br/>input_type=query]
    E --> F[Vector search top-k]
    D --> F
    F --> G[Rerank with rerank-2.5]
    G --> H[Top-n passages]
    H --> I[LLM generates grounded answer]
```

## Stage 1 — Ingest & chunk

Split documents into retrievable units (~256–1024 tokens). For long docs, consider [contextualized embeddings](../02-api-reference/03-contextualized-embeddings.md). See [Chunking strategies](../05-production-patterns/03-chunking-strategies.md).

```python
def chunk(text, size=800, overlap=100):
    words = text.split()
    step = size - overlap
    return [" ".join(words[i:i+size]) for i in range(0, len(words), step)]
```

## Stage 2 — Embed & store

```python
import voyageai
vo = voyageai.Client()

chunks = [...]  # list[str]
vectors = vo.embed(chunks, model="voyage-3.5", input_type="document").embeddings

# store (id, vector, text, metadata) in your vector DB
store = list(zip(range(len(chunks)), vectors, chunks))
```

## Stage 3 — Retrieve

```python
import numpy as np

def retrieve(question, k=20):
    q = np.array(vo.embed([question], model="voyage-3.5", input_type="query").embeddings[0])
    scored = [(np.dot(q, v), text) for (_id, v, text) in store]
    scored.sort(reverse=True, key=lambda x: x[0])
    return [t for _, t in scored[:k]]
```

## Stage 4 — Rerank

```python
def rerank(question, candidates, top_n=5):
    res = vo.rerank(query=question, documents=candidates,
                    model="rerank-2.5", top_k=top_n)
    return [candidates[r.index] for r in res.results]
```

## Stage 5 — Generate

Pass the top passages to your LLM as grounding context (here, Claude):

```python
import anthropic
claude = anthropic.Anthropic()

def answer(question):
    passages = rerank(question, retrieve(question))
    context = "\n\n".join(f"[{i+1}] {p}" for i, p in enumerate(passages))
    msg = claude.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=512,
        messages=[{
            "role": "user",
            "content": f"Use only the context to answer.\n\nContext:\n{context}\n\nQuestion: {question}",
        }],
    )
    return msg.content[0].text

print(answer("What does Anthropic recommend for embeddings?"))
```

## Design choices

| Decision | Recommendation |
|----------|----------------|
| Embedding model | `voyage-3.5` (general), `voyage-4-large` (best), `voyage-code-3` (code) |
| Retrieve k | 20–100 candidates |
| Rerank | `rerank-2.5`, keep top 3–10 |
| Chunk size | 256–1024 tokens with overlap |
| input_type | `document` to index, `query` to search |
| Storage | int8/512-dim to cut vector DB cost |

## Why add reranking?

Pure vector search returns "roughly relevant" results. Reranking re-reads each candidate against the query and reorders by true relevance, typically improving answer accuracy and reducing the number of passages you must send to the LLM. See [RAG with rerank recipe](../06-recipes/02-rag-with-rerank.md).

## Related

- [Anthropic Claude RAG](04-anthropic-claude-rag.md)
- [Vector databases](02-vector-databases.md)
- [Evaluating retrieval](../05-production-patterns/04-evaluating-retrieval.md)
