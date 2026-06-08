# Core Use Cases

> The main jobs Voyage embeddings and rerankers do in production: semantic search, RAG, reranking, classification, clustering, and deduplication.

Embeddings reduce nearly every "is this similar to that?" problem to **vector math**. Below are the canonical applications, each with the model you'd reach for first.

## 1. Semantic search

Find documents by *meaning*, not keywords. Embed your corpus once, embed the query at request time, return the nearest vectors.

- **Models:** `voyage-3.5` (balanced), `voyage-4-large` (best quality), `voyage-3.5-lite` (cheapest).
- **Tip:** use `input_type="document"` when indexing and `input_type="query"` when searching.
- See [Semantic search recipe](../06-recipes/01-semantic-search.md).

## 2. Retrieval-Augmented Generation (RAG)

Ground an LLM (e.g. Claude) in your own data: retrieve relevant passages with Voyage, then feed them to the model so it answers from facts instead of hallucinating.

- **Models:** any text embedding model + optionally `rerank-2.5` + `voyage-context-3` for chunked docs.
- See [RAG pipeline](../04-integrations/01-rag-pipeline.md) and [Anthropic Claude RAG](../04-integrations/04-anthropic-claude-rag.md).

## 3. Reranking

Vector search is fast but approximate. A **cross-encoder reranker** reads the query and each candidate *together* and produces a precise relevance score — typically lifting top-k precision substantially.

- **Models:** `rerank-2.5` (quality), `rerank-2.5-lite` (latency).
- **Pattern:** retrieve 50–100 candidates by vector search, rerank, keep the top 5–10.
- See [Rerank API](../02-api-reference/02-rerank.md).

## 4. Classification

Embed labeled examples, then classify new inputs by nearest-centroid or a small classifier trained on the vectors (logistic regression / kNN).

- **Models:** `voyage-3.5`; omit `input_type` for symmetric tasks.
- **Why it works:** semantically similar inputs cluster together in vector space.

## 5. Clustering & topic discovery

Group unlabeled text by similarity (k-means, HDBSCAN) to surface themes, dedupe FAQs, or organize a knowledge base.

- **Models:** `voyage-3.5` / `voyage-3.5-lite`.
- **Tip:** lower `output_dimension` (e.g. 512) speeds up clustering with little quality loss.

## 6. Deduplication & near-duplicate detection

High cosine similarity between two embeddings flags duplicates or paraphrases — useful for content moderation, data cleaning, and plagiarism checks.

## 7. Recommendation

Embed items and users' interaction history; recommend the nearest items. Multimodal embeddings let you recommend across text and images together.

## 8. Code search

Search a codebase by intent ("function that retries an HTTP request with backoff") using a model trained on code.

- **Model:** `voyage-code-3`.
- See [Code search recipe](../06-recipes/03-code-search.md).

## 9. Multimodal search

Search images by text, text by images, or mixed content in one shared vector space.

- **Model:** `voyage-multimodal-3`.
- See [Multimodal search recipe](../06-recipes/04-multimodal-search.md).

## Choosing the right tool

| Goal | Reach for |
|------|-----------|
| General semantic search / RAG | `voyage-3.5` or `voyage-4-large` |
| Lowest cost / latency | `voyage-4-lite` / `voyage-3.5-lite` |
| Precise top-k ordering | `rerank-2.5` |
| Long documents split into chunks | `voyage-context-3` |
| Source code | `voyage-code-3` |
| Finance / legal text | `voyage-finance-2` / `voyage-law-2` |
| Text + images | `voyage-multimodal-3` |

See the full [Models overview](04-models-overview.md) and [Model cheatsheet](../07-reference/04-model-cheatsheet.md).
