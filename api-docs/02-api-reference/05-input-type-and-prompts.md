# input_type & Retrieval Prompts

> The `input_type` parameter tells Voyage whether you're embedding a **query** or a **document**, prepending a retrieval prompt that measurably improves search quality.

## The three modes

| `input_type` | Meaning | Use for |
|--------------|---------|---------|
| `"document"` | This text is something to be retrieved | Indexing your corpus |
| `"query"` | This text is a search request | Embedding user queries |
| *(omitted)* | Symmetric — no role | Clustering, classification, dedup, similarity |

## What actually happens

When you set `input_type`, Voyage prepends a short instruction to the text *before* embedding (you don't see it; it's internal):

- `"query"` → roughly *"Represent the query for retrieving supporting documents:"*
- `"document"` → roughly *"Represent the document for retrieval:"*

This nudges the model to encode queries and documents so they align better in vector space — the core of **asymmetric retrieval**.

> **Note:** Embeddings created with different `input_type` values are still in the same space and remain comparable. The prompt only optimizes the geometry for retrieval.

## The golden rule

> **Index with `"document"`. Search with `"query"`.** Be consistent across your entire corpus.

```python
import voyageai
vo = voyageai.Client()

# Indexing time
doc_vecs = vo.embed(corpus, model="voyage-3.5", input_type="document").embeddings

# Query time
q_vec = vo.embed(["user question"], model="voyage-3.5", input_type="query").embeddings[0]
```

## When to omit input_type

For **symmetric** tasks where both sides play the same role, omit it:

| Task | Why symmetric |
|------|---------------|
| Clustering | All items compared to each other |
| Classification | Inputs vs label centroids of the same kind |
| Deduplication | Comparing texts of equal status |
| Sentence similarity (STS) | Both sentences are peers |

```python
vecs = vo.embed(sentences, model="voyage-3.5").embeddings  # no input_type
```

## cURL examples

```bash
# Document (indexing)
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"voyage-3.5","input":"Paris is the capital of France.","input_type":"document"}'

# Query (searching)
curl https://api.voyageai.com/v1/embeddings \
  -H "Authorization: Bearer $VOYAGE_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"voyage-3.5","input":"What is the capital of France?","input_type":"query"}'
```

## Consistency checklist

> **Warning:** Mixing conventions silently degrades retrieval. Lock these down across indexing and querying:

- [ ] Same **model** for documents and queries.
- [ ] Same **`output_dimension`**.
- [ ] Same **`output_dtype`**.
- [ ] `"document"` at index time, `"query"` at search time (or omit on both for symmetric).

If you change any of these, **re-embed the whole corpus**.

## Effect on quality

Using the correct `input_type` typically improves retrieval metrics (recall@k, nDCG) over omitting it for search workloads. It costs nothing extra and is recommended for all RAG/search use cases.

## Related

- [Embeddings API](01-embeddings.md)
- [Embeddings concepts](../00-overview/05-embeddings-concepts.md)
- [Semantic search recipe](../06-recipes/01-semantic-search.md)
