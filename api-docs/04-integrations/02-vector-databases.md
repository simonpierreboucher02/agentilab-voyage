# Vector Databases

> Store Voyage embeddings in pgvector, Pinecone, Qdrant, Chroma, Milvus, Weaviate, or MongoDB Atlas — with the right dimension, metric, and quantization.

## What a vector DB does

A vector database indexes embeddings for fast **approximate nearest-neighbor (ANN)** search. You insert `(id, vector, metadata)` and query with a vector to get the closest matches.

## Match these settings to Voyage

| Setting | Value |
|---------|-------|
| Dimension | Must equal your `output_dimension` (default 1024) |
| Metric | Cosine or dot product (Voyage vectors are normalized) |
| Binary embeddings | Use Hamming distance + bit storage |
| Consistency | Index and query with the same model + dim + dtype + input_type convention |

> **Warning:** The DB's configured dimension must match the embedding dimension exactly, or inserts will fail.

## pgvector (PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE docs (
  id     bigserial PRIMARY KEY,
  text   text,
  embedding vector(1024)        -- match output_dimension
);

-- cosine index
CREATE INDEX ON docs USING hnsw (embedding vector_cosine_ops);
```

```python
import voyageai, psycopg2
vo = voyageai.Client()

vec = vo.embed(["hello"], model="voyage-3.5", input_type="document").embeddings[0]
cur.execute("INSERT INTO docs (text, embedding) VALUES (%s, %s)", ("hello", vec))

q = vo.embed(["greeting"], model="voyage-3.5", input_type="query").embeddings[0]
cur.execute("SELECT text FROM docs ORDER BY embedding <=> %s::vector LIMIT 5", (q,))
```

For int8/binary, use pgvector's `halfvec` / `bit` types and the matching operators.

## Pinecone

```python
import voyageai
from pinecone import Pinecone, ServerlessSpec

vo = voyageai.Client()
pc = Pinecone(api_key="...")
pc.create_index("voyage", dimension=1024, metric="cosine",
                spec=ServerlessSpec(cloud="aws", region="us-east-1"))
index = pc.Index("voyage")

vecs = vo.embed(["a", "b"], model="voyage-3.5", input_type="document").embeddings
index.upsert([(str(i), v, {"text": t}) for i, (v, t) in enumerate(zip(vecs, ["a", "b"]))])

q = vo.embed(["query"], model="voyage-3.5", input_type="query").embeddings[0]
print(index.query(vector=q, top_k=5, include_metadata=True))
```

## Qdrant

```python
import voyageai
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

vo = voyageai.Client()
qc = QdrantClient(":memory:")
qc.create_collection("voyage",
    vectors_config=VectorParams(size=1024, distance=Distance.COSINE))

vecs = vo.embed(["a", "b"], model="voyage-3.5", input_type="document").embeddings
qc.upsert("voyage", [PointStruct(id=i, vector=v, payload={"text": t})
                     for i, (v, t) in enumerate(zip(vecs, ["a", "b"]))])

q = vo.embed(["query"], model="voyage-3.5", input_type="query").embeddings[0]
print(qc.search("voyage", query_vector=q, limit=5))
```

Qdrant supports scalar (int8) and binary quantization natively — pair with Voyage `output_dtype`.

## Chroma

```python
import voyageai, chromadb
vo = voyageai.Client()
client = chromadb.Client()
col = client.create_collection("voyage")

docs = ["a", "b"]
vecs = vo.embed(docs, model="voyage-3.5", input_type="document").embeddings
col.add(ids=["1", "2"], embeddings=vecs, documents=docs)

q = vo.embed(["query"], model="voyage-3.5", input_type="query").embeddings[0]
print(col.query(query_embeddings=[q], n_results=5))
```

## MongoDB Atlas Vector Search

Since Voyage is part of MongoDB, Atlas Vector Search is a natural pairing:

```python
import voyageai, pymongo
vo = voyageai.Client()
coll = pymongo.MongoClient("mongodb+srv://...")["db"]["docs"]

vec = vo.embed(["hello"], model="voyage-3.5", input_type="document").embeddings[0]
coll.insert_one({"text": "hello", "embedding": vec})
# Create an Atlas vector index on `embedding` with 1024 dims, cosine similarity.
```

## Choosing a metric

| Voyage dtype | Metric | Storage type |
|--------------|--------|--------------|
| `float` | cosine / dot | float32 |
| `int8` / `uint8` | cosine / dot | int8 (scalar quantization) |
| `binary` / `ubinary` | Hamming | bit-packed |

See [Output dimensions & dtypes](../02-api-reference/06-output-dimensions-and-dtypes.md) and [Cost & quantization](../05-production-patterns/01-cost-and-quantization.md).

## Related

- [RAG pipeline](01-rag-pipeline.md)
- [LangChain & LlamaIndex](03-langchain-llamaindex.md)
