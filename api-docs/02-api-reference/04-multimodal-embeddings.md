# Multimodal Embeddings

> `POST /v1/multimodalembeddings` — embed interleaved **text and images** into one shared vector space. Powered by `voyage-multimodal-3`.

## What it does

Multimodal embeddings put text and images in the **same** vector space, so you can search images with text, text with images, or mixed documents (e.g. a page with a caption and a figure). The output is a single 1024-dim vector per input regardless of modality mix.

## Endpoint

```
POST https://api.voyageai.com/v1/multimodalembeddings
```

Headers: `Authorization: Bearer $VOYAGE_API_KEY`, `Content-Type: application/json`.

## Request body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | ✅ | `voyage-multimodal-3` or `voyage-multimodal-3.5`. |
| `inputs` | object[] | ✅ | Array of inputs; each has a `content` array of typed parts. |
| `input_type` | string | — | `"query"`, `"document"`, or omit. |

### Content parts

Each `inputs[].content[]` element is one of:

| Type | Field | Description |
|------|-------|-------------|
| `text` | `text` | A text string. |
| `image_url` | `image_url` | A URL pointing to an image. |
| `image_base64` | `image_base64` | A data URI, e.g. `data:image/png;base64,...`. |

```json
{
  "model": "voyage-multimodal-3",
  "inputs": [
    {
      "content": [
        { "type": "text", "text": "A photo of a golden retriever puppy" },
        { "type": "image_url", "image_url": "https://example.com/puppy.jpg" }
      ]
    }
  ],
  "input_type": "document"
}
```

## Image constraints

| Constraint | Value |
|------------|-------|
| Max pixels per image | 16 million |
| Max file size | 20 MB |
| Formats | Common image types (PNG, JPEG, GIF, WEBP) |
| Pixel→token billing | ≈ every 560 pixels = 1 token |

## Token / pixel limits

| Limit | Value |
|-------|-------|
| Max tokens per input | 32,000 |
| Max tokens across all inputs | 320,000 |

## Minimal request (text + image URL)

```bash
curl https://api.voyageai.com/v1/multimodalembeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-multimodal-3",
    "inputs": [
      { "content": [
        { "type": "text", "text": "a golden retriever puppy" },
        { "type": "image_url", "image_url": "https://example.com/puppy.jpg" }
      ] }
    ],
    "input_type": "document"
  }'
```

## Response body

```json
{
  "object": "list",
  "data": [
    { "object": "embedding", "index": 0, "embedding": [0.012, -0.034, "..."] }
  ],
  "model": "voyage-multimodal-3",
  "usage": { "text_tokens": 6, "image_pixels": 1048576, "total_tokens": 1879 }
}
```

| Field | Description |
|-------|-------------|
| `data[].embedding` | The 1024-dim vector for that input. |
| `usage.text_tokens` | Text tokens billed. |
| `usage.image_pixels` | Image pixels billed. |
| `usage.total_tokens` | Combined billable tokens (pixels converted to tokens). |

## Examples

### Python — official SDK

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

> **Note:** The SDK accepts PIL images and URLs directly in the inner list. Over REST you build the explicit `content` parts shown above.

### Python — requests (base64 image)

```python
import os, base64, requests

with open("puppy.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = requests.post(
    "https://api.voyageai.com/v1/multimodalembeddings",
    headers={"Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
             "Content-Type": "application/json"},
    json={
        "model": "voyage-multimodal-3",
        "inputs": [{
            "content": [
                {"type": "text", "text": "a golden retriever puppy"},
                {"type": "image_base64", "image_base64": f"data:image/png;base64,{b64}"},
            ]
        }],
        "input_type": "document",
    },
)
resp.raise_for_status()
print(len(resp.json()["data"][0]["embedding"]))  # 1024
```

### Cross-modal search

Embed images as documents, then embed a text query and compare — the shared space makes text→image search work:

```python
images = vo.multimodal_embed(
    inputs=[["https://example.com/a.jpg"], ["https://example.com/b.jpg"]],
    model="voyage-multimodal-3", input_type="document",
).embeddings

query = vo.multimodal_embed(
    inputs=[["a dog playing in snow"]],
    model="voyage-multimodal-3", input_type="query",
).embeddings[0]
```

## Related

- [Multimodal code example](../03-code-examples/06-multimodal-example.md)
- [Multimodal search recipe](../06-recipes/04-multimodal-search.md)
