# cURL Examples

> Copy-paste cURL for every Voyage endpoint. All use `$VOYAGE_API_KEY`.

## Setup

```bash
export VOYAGE_API_KEY="pa-...your-key..."
```

## Text embedding (single)

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-3.5",
    "input": "The quick brown fox.",
    "input_type": "document"
  }'
```

## Text embedding (batch)

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-3.5",
    "input": ["first document", "second document", "third document"],
    "input_type": "document"
  }'
```

## Query embedding with reduced dimension + quantization

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-3-large",
    "input": "what is the capital of france?",
    "input_type": "query",
    "output_dimension": 512,
    "output_dtype": "int8"
  }'
```

## Rerank

```bash
curl https://api.voyageai.com/v1/rerank \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "rerank-2.5",
    "query": "What is the capital of France?",
    "documents": [
      "Paris is the capital of France.",
      "Berlin is the capital of Germany.",
      "The Eiffel Tower is in Paris."
    ],
    "top_k": 2,
    "return_documents": true
  }'
```

## Contextualized chunk embeddings

```bash
curl https://api.voyageai.com/v1/contextualizedembeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-context-3",
    "inputs": [["Revenue rose.", "It grew 12% year over year.", "Margins held steady."]],
    "input_type": "document"
  }'
```

## Multimodal (text + image URL)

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

## Code search with voyage-code-3

```bash
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "voyage-code-3",
    "input": "def retry_with_backoff(fn, attempts=5): ...",
    "input_type": "document"
  }'
```

## Pretty-print and extract with jq

```bash
# Print the embedding dimension
curl -s https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"voyage-3.5","input":"hello"}' \
  | jq '.data[0].embedding | length'

# Print token usage
curl -s https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"voyage-3.5","input":"hello"}' \
  | jq '.usage.total_tokens'
```

## Handle errors

```bash
# Show HTTP status and body together
curl -s -w "\nHTTP %{http_code}\n" https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{"input":"missing model"}'
# -> {"detail":[{"msg":"field required","loc":["body","model"]}]}  HTTP 422
```

## Related

- [Python examples](02-python-examples.md)
- [JavaScript examples](03-javascript-examples.md)
- [All endpoints](../02-api-reference/09-all-endpoints.md)
