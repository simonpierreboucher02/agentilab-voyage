# Your First Embedding

> Send your first request to `/v1/embeddings` with cURL, Python, and JavaScript — then read the response.

## Prerequisites

```bash
export VOYAGE_API_KEY="pa-...your-key..."
```

## cURL

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-3.5",
    "input": "The quick brown fox jumps over the lazy dog.",
    "input_type": "document"
  }'
```

## Python — official SDK (recommended)

```bash
pip install voyageai
```

```python
import voyageai

vo = voyageai.Client()  # reads VOYAGE_API_KEY

result = vo.embed(
    ["The quick brown fox jumps over the lazy dog."],
    model="voyage-3.5",
    input_type="document",
)

vec = result.embeddings[0]
print(f"dimensions: {len(vec)}")   # 1024
print(f"first 5:    {vec[:5]}")
print(f"tokens:     {result.total_tokens}")
```

## Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.voyageai.com/v1/embeddings",
    headers={"Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
             "Content-Type": "application/json"},
    json={"model": "voyage-3.5",
          "input": "The quick brown fox jumps over the lazy dog.",
          "input_type": "document"},
)
resp.raise_for_status()
body = resp.json()
print(len(body["data"][0]["embedding"]))  # 1024
```

## JavaScript — fetch

```javascript
const resp = await fetch("https://api.voyageai.com/v1/embeddings", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "voyage-3.5",
    input: "The quick brown fox jumps over the lazy dog.",
    input_type: "document",
  }),
});
const data = await resp.json();
console.log(data.data[0].embedding.length); // 1024
```

## The response

```json
{
  "object": "list",
  "data": [
    {
      "object": "embedding",
      "index": 0,
      "embedding": [0.021, -0.013, 0.087, "... 1021 more numbers ..."]
    }
  ],
  "model": "voyage-3.5",
  "usage": { "total_tokens": 11 }
}
```

| Field | Meaning |
|-------|---------|
| `data[0].embedding` | The 1024-dim vector for your text |
| `data[0].index` | Position of the input (useful with batches) |
| `usage.total_tokens` | Billable tokens consumed |

## Embed many texts at once

`input` accepts an array — batching is much more efficient than one call per text:

```python
result = vo.embed(
    ["first document", "second document", "third document"],
    model="voyage-3.5",
    input_type="document",
)
print(len(result.embeddings))  # 3
```

The response `data` array preserves order via the `index` field.

## What next?

- Compare two embeddings with cosine similarity — see [Embeddings concepts](../00-overview/05-embeddings-concepts.md).
- Choose dimensions and quantization — see [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md).
- Build search — see [Semantic search recipe](../06-recipes/01-semantic-search.md).
