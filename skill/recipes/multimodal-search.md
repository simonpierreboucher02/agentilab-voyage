# Recipe — Multimodal Search

## Goal

Search across **text and images** in one shared vector space using `voyage_multimodal_embed`, so a text query can retrieve images (and vice versa).

## When

Product catalogs (photo + title), screenshots, diagrams, scanned/figure-heavy PDFs — any retrieval that mixes images with text.

## Steps

1. Use `voyage_multimodal_embed` with model `voyage-multimodal-3`.
2. **Index:** embed each item as an `inputs` entry whose `content` interleaves `text` and image parts (`image_url` or `image_base64`), with `input_type: "document"`.
3. **Query:** embed the search text (or a text+image query) with `input_type: "query"`.
4. Nearest-neighbor search across the shared space.
5. Cite the model and tokens.

## Example — index an item (text + image URL)

```json
{
  "name": "voyage_multimodal_embed",
  "arguments": {
    "inputs": [
      { "content": [
        { "type": "text", "text": "Red mountain bike, aluminium frame" },
        { "type": "image_url", "image_url": "https://example.com/bike.jpg" }
      ] }
    ],
    "model": "voyage-multimodal-3",
    "input_type": "document"
  }
}
```

## Example — query (text only)

```json
{
  "name": "voyage_multimodal_embed",
  "arguments": {
    "inputs": [ { "content": [ { "type": "text", "text": "a red bicycle" } ] } ],
    "model": "voyage-multimodal-3",
    "input_type": "query"
  }
}
```

## Example — base64 image part

```json
{
  "name": "voyage_multimodal_embed",
  "arguments": {
    "inputs": [ { "content": [ { "type": "image_base64", "image_base64": "data:image/png;base64,iVBORw0KGgo..." } ] } ]
  }
}
```

## Output (shape)

```json
{
  "object": "list",
  "model": "voyage-multimodal-3",
  "data": [ { "object": "embedding", "index": 0, "embedding": [0.01, -0.02, "...1024 dims..."] } ],
  "usage": { "total_tokens": 30 }
}
```

> Live-verified: `voyage-multimodal-3` returns 1024-dim vectors for interleaved text+image inputs.

## Cite

Report: *"Embedded with `voyage-multimodal-3` (30 total tokens)."*

## Edge cases

- **Wrong part shape** → use `{ "type": "image_url", "image_url": "..." }` or `{ "type": "image_base64", "image_base64": "..." }` plus optional `text` parts.
- **Unreachable image URL** → `422`; ensure Voyage can fetch it (and don't pass private URLs).
- **`input_type` mismatch** → keep `document` at index, `query` at search, same as text embeddings.
- **Large/high-res images** → higher token cost; downscale when possible.

See [reference/models.md](../reference/models.md) and [recipes/semantic-search.md](semantic-search.md).
