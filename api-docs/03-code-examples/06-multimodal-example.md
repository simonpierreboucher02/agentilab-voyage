# Multimodal Example

> Embed text and images into one shared space and run text→image and image→image search with `voyage-multimodal-3`.

## Setup

```bash
pip install voyageai numpy pillow requests
export VOYAGE_API_KEY="pa-...your-key..."
```

## 1. Embed an image library (Python SDK)

```python
import numpy as np
import voyageai

vo = voyageai.Client()

images = [
    "https://example.com/dog-snow.jpg",
    "https://example.com/cat-sofa.jpg",
    "https://example.com/beach-sunset.jpg",
]

# Each input is a list of content pieces (text and/or images/URLs).
img_vecs = np.array(
    vo.multimodal_embed(
        inputs=[[url] for url in images],
        model="voyage-multimodal-3",
        input_type="document",
    ).embeddings
)
print(img_vecs.shape)  # (3, 1024)
```

## 2. Text → image search

```python
q = np.array(
    vo.multimodal_embed(
        inputs=[["a dog playing in the snow"]],
        model="voyage-multimodal-3",
        input_type="query",
    ).embeddings[0]
)

scores = img_vecs @ q
best = int(np.argmax(scores))
print("best match:", images[best])  # dog-snow.jpg
```

## 3. Mixed text + image input

```python
result = vo.multimodal_embed(
    inputs=[
        ["A product photo of red running shoes", "https://example.com/shoes.jpg"],
    ],
    model="voyage-multimodal-3",
    input_type="document",
)
print(len(result.embeddings[0]))  # 1024
```

## 4. Base64 image over raw HTTP

```python
import os, base64, requests

with open("local.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

resp = requests.post(
    "https://api.voyageai.com/v1/multimodalembeddings",
    headers={"Authorization": f"Bearer {os.environ['VOYAGE_API_KEY']}",
             "Content-Type": "application/json"},
    json={
        "model": "voyage-multimodal-3",
        "inputs": [{
            "content": [
                {"type": "text", "text": "a local image with caption"},
                {"type": "image_base64", "image_base64": f"data:image/png;base64,{b64}"},
            ]
        }],
        "input_type": "document",
    },
)
resp.raise_for_status()
body = resp.json()
print("dim:", len(body["data"][0]["embedding"]))
print("usage:", body["usage"])  # text_tokens, image_pixels, total_tokens
```

## 5. JavaScript (image URL via fetch)

```javascript
const resp = await fetch("https://api.voyageai.com/v1/multimodalembeddings", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "voyage-multimodal-3",
    inputs: [
      {
        content: [
          { type: "text", text: "a golden retriever puppy" },
          { type: "image_url", image_url: "https://example.com/puppy.jpg" },
        ],
      },
    ],
    input_type: "document",
  }),
});
const data = await resp.json();
console.log(data.data[0].embedding.length, data.usage);
```

## Constraints recap

| Constraint | Value |
|------------|-------|
| Max pixels per image | 16M |
| Max file size | 20 MB |
| Output dim | 1024 |
| Billing | $0.12/1M text tokens + $0.60/1B pixels |
| Pixel→token | ≈ 560 px = 1 token |

> **Note:** Index images with `input_type="document"` and queries with `input_type="query"` exactly as you do for text retrieval.

## Related

- [Multimodal embeddings API](../02-api-reference/04-multimodal-embeddings.md)
- [Multimodal search recipe](../06-recipes/04-multimodal-search.md)
