# Glossary

> Key terms used throughout the Voyage AI documentation.

| Term | Definition |
|------|------------|
| **Embedding** | A fixed-length vector of numbers representing the meaning of text or an image. |
| **Vector** | An ordered list of numbers; an embedding is a vector. |
| **Dimension** | The number of values in a vector (e.g. 1024). Controlled by `output_dimension`. |
| **Dense vector** | A vector where most/all dimensions carry information (unlike sparse keyword vectors). |
| **Cosine similarity** | Similarity measured as the angle between two vectors; ranges -1 to 1. |
| **Dot product** | Sum of element-wise products; equals cosine for normalized vectors. |
| **Hamming distance** | Number of differing bits between two binary vectors; used with `binary`/`ubinary`. |
| **Normalized vector** | A vector scaled to unit length. Voyage embeddings are normalized. |
| **Token** | The unit models process (~4 chars / 0.75 words in English). Billing is per token. |
| **Context length** | Max tokens a model accepts per input (e.g. 32K). |
| **Truncation** | Cutting an over-length input to fit the context (`truncation: true`). |
| **input_type** | Tells the model whether text is a `query` or `document`; prepends a retrieval prompt. |
| **Asymmetric retrieval** | Treating queries and documents differently for better search (via `input_type`). |
| **Symmetric task** | Tasks where both texts play the same role (clustering, dedup); omit `input_type`. |
| **output_dimension** | The requested vector length: 256/512/1024/2048 (Matryoshka models). |
| **output_dtype** | Numeric precision of each value: float/int8/uint8/binary/ubinary. |
| **Matryoshka** | Representation learning where shorter vectors are high-quality truncations of longer ones. |
| **Quantization** | Storing each value in fewer bits (int8, binary) to save space and speed up search. |
| **Bi-encoder** | Embeds query and document independently; fast but approximate (the embedding endpoint). |
| **Cross-encoder** | Reads query and document together for a precise relevance score (the reranker). |
| **Reranker** | A model that reorders candidate documents by relevance to a query (`rerank-2.5`). |
| **relevance_score** | The reranker's per-document relevance value; higher = more relevant. |
| **top_k** | The number of top results to return (rerank) or retrieve (search). |
| **Contextualized embedding** | Chunk embedding that incorporates context from sibling chunks (`voyage-context-3`). |
| **Chunk** | A piece of a document split for embedding/retrieval. |
| **Multimodal embedding** | A vector embedding text and images in one shared space (`voyage-multimodal-3`). |
| **RAG** | Retrieval-Augmented Generation: retrieve relevant context, then have an LLM answer from it. |
| **Vector database** | A store optimized for approximate nearest-neighbor (ANN) vector search. |
| **ANN** | Approximate Nearest Neighbor search — fast retrieval of the closest vectors. |
| **Recall@k** | Fraction of relevant items appearing in the top k results. |
| **MRR** | Mean Reciprocal Rank — how high the first relevant result appears. |
| **nDCG** | Normalized Discounted Cumulative Gain — ranking-quality metric weighting top positions. |
| **Batch API** | Asynchronous bulk processing at a ~33% discount (≈12-hour window). |
| **MCP** | Model Context Protocol — a standard for exposing tools to AI agents. |

## Related

- [Embeddings concepts](../00-overview/05-embeddings-concepts.md)
- [FAQ](02-faq.md)
