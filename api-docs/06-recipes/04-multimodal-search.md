# Recipe: Multimodal Search

> Search an image library with text (and vice versa) using `voyage-multimodal-3`, which puts text and images in one shared vector space.

## Goal

Index a set of images, then find them with natural-language queries — true cross-modal search.

## Step 1 — Embed the image library

```python
import numpy as np
import voyageai

vo = voyageai.Client()

images = [
    {"id": "dog",    "url": "https://example.com/dog-snow.jpg"},
    {"id": "cat",    "url": "https://example.com/cat-sofa.jpg"},
    {"id": "sunset", "url": "https://example.com/beach-sunset.jpg"},
]

img_vecs = np.array(
    vo.multimodal_embed(
        inputs=[[img["url"]] for img in images],
        model="voyage-multimodal-3",
        input_type="document",
    ).embeddings
)
```

## Step 2 — Search by text

```python
def search_images(query, k=2):
    q = np.array(
        vo.multimodal_embed(
            inputs=[[query]], model="voyage-multimodal-3", input_type="query"
        ).embeddings[0]
    )
    order = np.argsort(img_vecs @ q)[::-1][:k]
    return [images[i]["id"] for i in order]

print(search_images("a pet playing in the snow"))  # -> ['dog', ...]
```

## Step 3 — Search images by an image (reverse image search)

```python
def search_by_image(image_url, k=2):
    q = np.array(
        vo.multimodal_embed(
            inputs=[[image_url]], model="voyage-multimodal-3", input_type="query"
        ).embeddings[0]
    )
    order = np.argsort(img_vecs @ q)[::-1][:k]
    return [images[i]["id"] for i in order]
```

## Step 4 — Index mixed text+image documents

For documents like product cards or report pages that combine a caption and a figure:

```python
products = [
    ["Red running shoes, lightweight mesh", "https://example.com/shoes-red.jpg"],
    ["Blue hiking boots, waterproof",       "https://example.com/boots-blue.jpg"],
]
prod_vecs = np.array(
    vo.multimodal_embed(inputs=products, model="voyage-multimodal-3", input_type="document").embeddings
)
```

Now a text query like *"waterproof footwear"* retrieves the right product across both its text and image.

## cURL (single multimodal input)

```bash
curl https://api.voyageai.com/v1/multimodalembeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{
    "model":"voyage-multimodal-3",
    "inputs":[{"content":[
      {"type":"text","text":"red running shoes"},
      {"type":"image_url","image_url":"https://example.com/shoes-red.jpg"}
    ]}],
    "input_type":"document"
  }'
```

## Constraints

| Limit | Value |
|-------|-------|
| Max pixels/image | 16M |
| Max file size | 20 MB |
| Output dim | 1024 |
| Billing | $0.12/1M text tok + $0.60/1B px |

## Tips

| Tip | Why |
|-----|-----|
| `document` to index, `query` to search | Same asymmetry as text |
| Resize huge images | Stay under 16M px and cut pixel cost |
| Store image IDs/URLs as metadata | Map vectors back to images |
| Add captions to images | Richer, more searchable embeddings |

## Related

- [Multimodal embeddings API](../02-api-reference/04-multimodal-embeddings.md)
- [Multimodal code example](../03-code-examples/06-multimodal-example.md)
