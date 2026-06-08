# Python Examples

> End-to-end Python for every endpoint, using both the official `voyageai` SDK and plain `requests`.

## Install

```bash
pip install voyageai          # official SDK (recommended)
pip install requests numpy    # for the raw-HTTP and similarity examples
export VOYAGE_API_KEY="pa-...your-key..."
```

## 1. Embeddings — official SDK

```python
import voyageai

vo = voyageai.Client()  # reads VOYAGE_API_KEY

result = vo.embed(
    ["first document", "second document"],
    model="voyage-3.5",
    input_type="document",
)
print(len(result.embeddings))      # 2
print(len(result.embeddings[0]))   # 1024
print("tokens:", result.total_tokens)
```

## 2. Embeddings — requests

```python
import os, requests

HEADERS = {
    "Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
    "Content-Type": "application/json",
}

def embed(texts, model="voyage-3.5", input_type=None, **kw):
    payload = {"model": model, "input": texts}
    if input_type:
        payload["input_type"] = input_type
    payload.update(kw)
    r = requests.post("https://api.voyageai.com/v1/embeddings",
                      headers=HEADERS, json=payload)
    r.raise_for_status()
    return [d["embedding"] for d in r.json()["data"]]

vecs = embed(["hello", "world"], input_type="document")
print(len(vecs), len(vecs[0]))
```

## 3. Cosine similarity / nearest neighbor

```python
import numpy as np
import voyageai

vo = voyageai.Client()
corpus = [
    "Voyage builds embedding models.",
    "Claude is an AI assistant by Anthropic.",
    "Paris is the capital of France.",
]
doc_vecs = np.array(vo.embed(corpus, model="voyage-3.5", input_type="document").embeddings)

q = np.array(vo.embed(["who makes embeddings?"], model="voyage-3.5", input_type="query").embeddings[0])

scores = doc_vecs @ q              # vectors are normalized -> dot == cosine
best = int(np.argmax(scores))
print(corpus[best])               # Voyage builds embedding models.
```

## 4. Rerank — official SDK

```python
import voyageai
vo = voyageai.Client()

reranked = vo.rerank(
    query="What is the capital of France?",
    documents=[
        "Paris is the capital of France.",
        "Berlin is the capital of Germany.",
        "The Eiffel Tower is in Paris.",
    ],
    model="rerank-2.5",
    top_k=2,
)
for r in reranked.results:
    print(round(r.relevance_score, 3), "->", r.document)
```

## 5. Contextualized chunk embeddings

```python
import voyageai
vo = voyageai.Client()

result = vo.contextualized_embed(
    inputs=[
        ["Revenue rose.", "It grew 12% year over year.", "Margins held steady."],
    ],
    model="voyage-context-3",
    input_type="document",
)
for doc in result.results:
    print("chunks:", len(doc.embeddings), "dim:", len(doc.embeddings[0]))
```

## 6. Multimodal embeddings

```python
import voyageai
vo = voyageai.Client()

result = vo.multimodal_embed(
    inputs=[
        ["a golden retriever puppy", "https://example.com/puppy.jpg"],
    ],
    model="voyage-multimodal-3",
    input_type="document",
)
print(len(result.embeddings[0]))  # 1024
```

## 7. Token counting & cost estimate

```python
import voyageai
vo = voyageai.Client()

texts = ["one piece of text", "another piece of text"]
tokens = vo.count_tokens(texts, model="voyage-3.5")
price_per_m = 0.06  # voyage-3.5
print(f"{tokens} tokens ≈ ${tokens/1_000_000*price_per_m:.6f}")
```

## 8. Batch a large corpus with backoff

```python
import time, voyageai
vo = voyageai.Client()  # SDK retries transient errors automatically

def embed_corpus(texts, model="voyage-3.5", batch=128):
    out = []
    for i in range(0, len(texts), batch):
        chunk = texts[i:i + batch]
        out.extend(vo.embed(chunk, model=model, input_type="document").embeddings)
        time.sleep(0.05)  # be gentle on rate limits
    return out
```

## 9. Quantized + reduced-dimension embeddings

```python
import voyageai
vo = voyageai.Client()

r = vo.embed(
    ["compact vector"],
    model="voyage-3.5",
    output_dimension=512,
    output_dtype="int8",
)
print(len(r.embeddings[0]), type(r.embeddings[0][0]))  # 512 ints
```

## Related

- [JavaScript examples](03-javascript-examples.md)
- [Rerank example](05-rerank-example.md)
- [RAG pipeline](../04-integrations/01-rag-pipeline.md)
