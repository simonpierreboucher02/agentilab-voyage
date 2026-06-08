# Recipe: Code Search

> Search a codebase by intent using `voyage-code-3`, the model tuned for source code retrieval.

## Why a code model?

General embedding models treat code as prose. `voyage-code-3` is trained on code + natural language, so a query like *"function that retries an HTTP request with backoff"* matches the right function even if the words differ.

## Step 1 — Collect code chunks

Split by function/class, not by line count, so each chunk is a coherent unit.

```python
import os, ast

def python_functions(path):
    with open(path) as f:
        src = f.read()
    tree = ast.parse(src)
    out = []
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            seg = ast.get_source_segment(src, node)
            if seg:
                out.append({"name": node.name, "file": path, "code": seg})
    return out
```

## Step 2 — Embed the code

```python
import numpy as np
import voyageai

vo = voyageai.Client()

chunks = []
for root, _, files in os.walk("my_project"):
    for fn in files:
        if fn.endswith(".py"):
            chunks += python_functions(os.path.join(root, fn))

code_texts = [c["code"] for c in chunks]
code_vecs = np.array(
    vo.embed(code_texts, model="voyage-code-3", input_type="document").embeddings
)
```

## Step 3 — Search by intent

```python
def search_code(query, k=5):
    q = np.array(vo.embed([query], model="voyage-code-3", input_type="query").embeddings[0])
    order = np.argsort(code_vecs @ q)[::-1][:k]
    for i in order:
        print(f"{chunks[i]['file']}::{chunks[i]['name']}")

search_code("retry an http request with exponential backoff")
```

## Step 4 — Rerank for precision

```python
def search_code_reranked(query, k_retrieve=20, k_final=5):
    q = np.array(vo.embed([query], model="voyage-code-3", input_type="query").embeddings[0])
    order = list(np.argsort(code_vecs @ q)[::-1][:k_retrieve])
    cand = [code_texts[i] for i in order]
    rr = vo.rerank(query=query, documents=cand, model="rerank-2.5", top_k=k_final)
    return [chunks[order[r.index]] for r in rr.results]

for hit in search_code_reranked("parse a JSON config file safely"):
    print(hit["file"], hit["name"])
```

## Tips

| Tip | Why |
|-----|-----|
| Chunk by function/class | Coherent, retrievable units |
| Use `voyage-code-3` | Tuned for code |
| Embed docstrings + signature too | Improves recall |
| Rerank with `rerank-2.5` | Precise top results |
| Store `{file, name, lineno}` | Jump-to-source |

## Multi-language

`voyage-code-3` handles many languages. Use a language-appropriate splitter (tree-sitter is a good cross-language option) instead of Python's `ast` for non-Python code.

## Related

- [Models overview](../00-overview/04-models-overview.md)
- [Semantic search recipe](01-semantic-search.md)
- [Chunking strategies](../05-production-patterns/03-chunking-strategies.md)
