# LangChain & LlamaIndex

> Use Voyage embeddings and rerankers as first-class components in LangChain and LlamaIndex pipelines.

Both frameworks ship official Voyage integrations, so you rarely call the REST API directly.

## LangChain

### Install

```bash
pip install langchain-voyageai langchain-community
export VOYAGE_API_KEY="pa-...your-key..."
```

### Embeddings

```python
from langchain_voyageai import VoyageAIEmbeddings

embeddings = VoyageAIEmbeddings(model="voyage-3.5")

doc_vecs = embeddings.embed_documents(["first doc", "second doc"])  # input_type=document
q_vec = embeddings.embed_query("a question")                       # input_type=query
```

### In a vector store + retriever

```python
from langchain_community.vectorstores import FAISS

vs = FAISS.from_texts(["Paris is in France.", "Berlin is in Germany."], embeddings)
retriever = vs.as_retriever(search_kwargs={"k": 4})
print(retriever.invoke("capital of France"))
```

### Reranker (compression retriever)

```python
from langchain_voyageai import VoyageAIRerank
from langchain.retrievers import ContextualCompressionRetriever

reranker = VoyageAIRerank(model="rerank-2.5", top_k=3)
compressed = ContextualCompressionRetriever(
    base_compressor=reranker,
    base_retriever=retriever,
)
print(compressed.invoke("capital of France"))
```

### Full RAG chain with Claude

```python
from langchain_anthropic import ChatAnthropic
from langchain.chains import RetrievalQA

qa = RetrievalQA.from_chain_type(
    llm=ChatAnthropic(model="claude-sonnet-4-5"),
    retriever=compressed,
)
print(qa.invoke("What is the capital of France?"))
```

## LlamaIndex

### Install

```bash
pip install llama-index-embeddings-voyageai llama-index-postprocessor-voyageai-rerank
```

### Embeddings

```python
from llama_index.embeddings.voyageai import VoyageEmbedding
from llama_index.core import Settings, VectorStoreIndex, Document

Settings.embed_model = VoyageEmbedding(
    model_name="voyage-3.5",
    voyage_api_key="...",  # or rely on VOYAGE_API_KEY
)

docs = [Document(text="Paris is the capital of France."),
        Document(text="Berlin is the capital of Germany.")]
index = VectorStoreIndex.from_documents(docs)
```

### Reranker as a node postprocessor

```python
from llama_index.postprocessor.voyageai_rerank import VoyageAIRerank

reranker = VoyageAIRerank(model="rerank-2.5", top_k=3)

query_engine = index.as_query_engine(
    similarity_top_k=10,
    node_postprocessors=[reranker],
)
print(query_engine.query("What is the capital of France?"))
```

## Why use the integrations?

| Benefit | Detail |
|---------|--------|
| Correct `input_type` | They set `document`/`query` for you |
| Batching & retries | Handled internally |
| Drop-in swap | Replace OpenAI/Cohere embeddings with one line |
| Reranker postprocessing | Plug `rerank-2.5` into existing retrievers |

> **Note:** Package names and APIs evolve. Confirm the latest on the LangChain and LlamaIndex docs and on [docs.voyageai.com](https://docs.voyageai.com).

## Related

- [RAG pipeline](01-rag-pipeline.md)
- [Anthropic Claude RAG](04-anthropic-claude-rag.md)
- [Vector databases](02-vector-databases.md)
