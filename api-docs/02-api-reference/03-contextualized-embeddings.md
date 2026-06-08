# Contextualized Embeddings

> `POST /v1/contextualizedembeddings` — embed document chunks *with awareness of their neighbors*. Powered by `voyage-context-3`.

## The problem it solves

When you split a long document into chunks for RAG, each chunk loses the context of the rest of the document. A chunk that says *"It grew 12% year-over-year"* is ambiguous on its own. **Contextualized chunk embeddings** encode each chunk together with the other chunks in the same document, so each vector carries surrounding context — improving retrieval accuracy without you having to stuff context into every chunk manually.

## Endpoint

```
POST https://api.voyageai.com/v1/contextualizedembeddings
```

Headers: `Authorization: Bearer $VOYAGE_API_KEY`, `Content-Type: application/json`.

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | `voyage-context-3`. |
| `inputs` | string[][] | ✅ | **Array of documents**, where each document is an **array of chunk strings**. |
| `input_type` | string | — | `"query"`, `"document"`, or omit. |
| `output_dimension` | int | — | `256`, `512`, `1024` (default), `2048`. |
| `output_dtype` | string | — | `float` (default), `int8`, `uint8`, `binary`, `ubinary`. |

> **Note:** `inputs` is a *list of lists*. The outer list is your documents; each inner list is that document's ordered chunks. Chunks in the same inner list are encoded **with shared context**.

### Input shape

```json
{
  "model": "voyage-context-3",
  "inputs": [
    ["Doc 1 chunk 1 ...", "Doc 1 chunk 2 ...", "Doc 1 chunk 3 ..."],
    ["Doc 2 chunk 1 ...", "Doc 2 chunk 2 ..."]
  ],
  "input_type": "document"
}
```

## Minimal request

```bash
curl https://api.voyageai.com/v1/contextualizedembeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-context-3",
    "inputs": [["Voyage builds embeddings.", "It is part of MongoDB.", "Anthropic recommends it."]],
    "input_type": "document"
  }'
```

## Response body

```json
{
  "object": "list",
  "data": [
    {
      "object": "list",
      "index": 0,
      "data": [
        { "object": "embedding", "index": 0, "embedding": [0.01, "..."] },
        { "object": "embedding", "index": 1, "embedding": [0.02, "..."] },
        { "object": "embedding", "index": 2, "embedding": [0.03, "..."] }
      ]
    }
  ],
  "model": "voyage-context-3",
  "usage": { "total_tokens": 14 }
}
```

| Field | Description |
|-------|-------------|
| `data[]` | One entry **per document**, with the document's `index`. |
| `data[].data[]` | One embedding **per chunk**, in chunk order. |
| `data[].data[].embedding` | The contextualized vector for that chunk. |
| `usage.total_tokens` | Billable tokens across all chunks. |

> **Note:** The response is *nested* — outer per-document, inner per-chunk — mirroring your `inputs` shape.

## Limits

| Limit | Value |
|-------|-------|
| Max documents (inputs) | 1,000 |
| Max total chunks | 16,000 |
| Max total tokens | 120,000 |
| Context per chunk | up to 32K |

## Examples

### Python — official SDK

```python
import voyageai
vo = voyageai.Client()

result = vo.contextualized_embed(
    inputs=[
        ["Voyage builds embeddings.", "It is part of MongoDB.", "Anthropic recommends it."],
        ["Claude generates answers.", "It reads retrieved context."],
    ],
    model="voyage-context-3",
    input_type="document",
)

for doc in result.results:
    for vec in doc.embeddings:
        print(len(vec))   # 1024 each
```

### Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.voyageai.com/v1/contextualizedembeddings",
    headers={"Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
             "Content-Type": "application/json"},
    json={
        "model": "voyage-context-3",
        "inputs": [["chunk one", "chunk two", "chunk three"]],
        "input_type": "document",
    },
)
resp.raise_for_status()
doc0 = resp.json()["data"][0]["data"]
print(len(doc0), "chunk vectors")
```

### Query side

Embed the user's query as a single one-chunk document with `input_type="query"`, then compare against your stored chunk vectors:

```python
q = vo.contextualized_embed(
    inputs=[["What does Anthropic recommend?"]],
    model="voyage-context-3",
    input_type="query",
).results[0].embeddings[0]
```

## When to use it

| Use contextualized when... | Use plain `/embeddings` when... |
|----------------------------|---------------------------------|
| Documents are long and chunked | Inputs are short, standalone |
| Chunks reference earlier context | Each text is self-contained |
| Retrieval accuracy is critical | Cost/simplicity dominates |

## Related

- [Chunking strategies](../05-production-patterns/03-chunking-strategies.md)
- [Contextual chunk retrieval recipe](../06-recipes/05-contextual-chunk-retrieval.md)
- [Embeddings API](01-embeddings.md)
