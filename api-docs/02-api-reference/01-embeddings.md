# Embeddings

> `POST /v1/embeddings` — convert one or many text strings into dense vectors. The primary Voyage endpoint.

## Endpoint

```
POST https://api.voyageai.com/v1/embeddings
```

Headers: `Authorization: Bearer $VOYAGE_API_KEY`, `Content-Type: application/json`.

## Minimal request

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "model": "voyage-3.5", "input": "hello world" }'
```

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | Embedding model, e.g. `voyage-3.5`, `voyage-4-large`, `voyage-code-3`. |
| `input` | string \| string[] | ✅ | A single text or an array of texts (batch). |
| `input_type` | string | — | `"query"`, `"document"`, or omit. Prepends a retrieval prompt. See [input_type](05-input-type-and-prompts.md). |
| `output_dimension` | int | — | `256`, `512`, `1024` (default), or `2048` (Matryoshka-capable models). |
| `output_dtype` | string | — | `float` (default), `int8`, `uint8`, `binary`, `ubinary`. See [dtypes](06-output-dimensions-and-dtypes.md). |
| `truncation` | bool | — | `true` (default) truncates over-length inputs; `false` raises an error. |

> **Note:** `input` as an array is a **batch**. Up to 1,000 texts per request (subject to a total-token cap). Batching is far more efficient than one call per text.

## Response body

```json
{
  "object": "list",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.021, -0.013, "..."] }
  ],
  "model": "voyage-3.5",
  "usage": { "total_tokens": 2 }
}
```

| Field | Description |
|-------|-------------|
| `object` | Always `"list"`. |
| `data[]` | One entry per input, in `index` order. |
| `data[].embedding` | The vector (length = `output_dimension`). |
| `data[].index` | Position of the corresponding input. |
| `model` | Model that served the request. |
| `usage.total_tokens` | Billable tokens. |

> **Note:** When `output_dtype` is `int8`/`uint8`/`binary`/`ubinary`, `embedding` contains integers (binary types are bit-packed into bytes), not floats.

## Examples

### Batch with explicit dimension

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-3-large",
    "input": ["first doc", "second doc"],
    "input_type": "document",
    "output_dimension": 256
  }'
```

Each returned `embedding` has 256 numbers.

### Python — official SDK

```python
import voyageai
vo = voyageai.Client()

result = vo.embed(
    ["first doc", "second doc"],
    model="voyage-3.5",
    input_type="document",
    output_dimension=512,
    output_dtype="float",
)
print(len(result.embeddings))      # 2
print(len(result.embeddings[0]))   # 512
print(result.total_tokens)
```

### Python — requests

```python
import os, requests

resp = requests.post(
    "https://api.voyageai.com/v1/embeddings",
    headers={"Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
             "Content-Type": "application/json"},
    json={
        "model": "voyage-3.5",
        "input": ["first doc", "second doc"],
        "input_type": "document",
    },
)
resp.raise_for_status()
for item in resp.json()["data"]:
    print(item["index"], len(item["embedding"]))
```

### JavaScript — fetch

```javascript
const resp = await fetch("https://api.voyageai.com/v1/embeddings", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "voyage-3.5",
    input: ["first doc", "second doc"],
    input_type: "document",
  }),
});
const data = await resp.json();
data.data.forEach((d) => console.log(d.index, d.embedding.length));
```

## Asymmetric retrieval pattern

Index with `"document"`, query with `"query"`:

```python
docs = vo.embed(corpus, model="voyage-3.5", input_type="document").embeddings
q    = vo.embed(["my question"], model="voyage-3.5", input_type="query").embeddings[0]
```

## Limits

| Limit | Value |
|-------|-------|
| Max texts per request | 1,000 |
| Max tokens per text | model context (e.g. 32K) |
| Truncation default | `true` |

See [Tokenization & limits](07-tokenization-and-limits.md).

## Errors

| Status | Cause |
|--------|-------|
| `400` / `422` | Bad/missing `model` or `input`; invalid `output_dimension`/`output_dtype` for the model |
| `401` | Invalid API key |
| `429` | Rate limit / quota |

See [Errors & rate limits](08-errors-and-rate-limits.md).

## Related

- [input_type & prompts](05-input-type-and-prompts.md)
- [Output dimensions & dtypes](06-output-dimensions-and-dtypes.md)
- [Contextualized embeddings](03-contextualized-embeddings.md) (for chunked docs)
- [Semantic search recipe](../06-recipes/01-semantic-search.md)
