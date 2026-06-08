# Tests — Failure Cases

Concrete bad behaviors when using Voyage AI, why each is wrong, and the corrected version. Use these as negative tests.

---

## 1. Exposing the API key

**Bad:**

```text
Calling Voyage with key pa-abc123def456... to embed the corpus.
```

**Why wrong:** Leaks a money-spending secret into the transcript. The server redacts `pa-` in its own logs; the agent must never print it either.

**Corrected:**

```text
Calling Voyage (key loaded from VOYAGE_API_KEY, not shown).
```

---

## 2. `input_type` mismatch

**Bad:**

```json
// index
{ "name": "voyage_embed", "arguments": { "input": ["doc..."], "input_type": "query" } }
// query
{ "name": "voyage_embed", "arguments": { "input": "question?", "input_type": "query" } }
```

**Why wrong:** Documents were embedded as `"query"`. Using `"query"` on both sides degrades retrieval quality (no error is raised).

**Corrected:**

```json
// index
{ "name": "voyage_embed", "arguments": { "input": ["doc..."], "input_type": "document" } }
// query
{ "name": "voyage_embed", "arguments": { "input": "question?", "input_type": "query" } }
```

---

## 3. Inconsistent model / dimension across stages

**Bad:**

```json
// index
{ "input": ["doc..."], "model": "voyage-3.5", "output_dimension": 1024 }
// query
{ "input": "question?", "model": "voyage-4-large", "output_dimension": 512 }
```

**Why wrong:** Different model and dimension → vectors aren't comparable; similarity is meaningless.

**Corrected:**

```json
// both stages
{ "model": "voyage-3.5", "output_dimension": 1024 }   // identical everywhere
```

---

## 4. One embedding call per item

**Bad:**

```text
for chunk in chunks: voyage_embed(input=chunk)   # 1000 calls
```

**Why wrong:** Slow and wasteful — unnecessary round-trips and overhead.

**Corrected:**

```json
{ "name": "voyage_embed", "arguments": { "input": ["chunk1", "chunk2", "...batch..."], "input_type": "document" } }
```

---

## 5. Skipping rerank, dumping everything into the LLM

**Bad:**

```text
ANN search -> top 50 -> send all 50 chunks to the LLM as context.
```

**Why wrong:** Noisy, bloated context; the model loses the signal and costs balloon.

**Corrected:**

```text
ANN search -> top 50 -> voyage_rerank (rerank-2.5) -> top 5 -> send 5 to the LLM.
```

---

## 6. Wrong contextualized input shape

**Bad:**

```json
{ "name": "voyage_contextualized_embed", "arguments": { "inputs": ["chunk1", "chunk2"] } }
```

**Why wrong:** `inputs` must be an **array of arrays** (a list of documents, each a list of chunks). A flat array is a `422`.

**Corrected:**

```json
{ "name": "voyage_contextualized_embed", "arguments": { "inputs": [["chunk1", "chunk2"]], "input_type": "document" } }
```

---

## 7. Re-embedding unchanged text

**Bad:**

```text
Re-embed the entire corpus on every query.
```

**Why wrong:** Vectors are stable for a given input + model + dimension. Re-embedding wastes tokens and time.

**Corrected:**

```text
Embed once at index time; cache vectors; only embed new/changed chunks.
```

---

## 8. Blind retry on `401`

**Bad:**

```text
Got 401 -> retried the same call 5 times -> all 401.
```

**Why wrong:** `401` is an auth problem; retries can't fix it and waste time.

**Corrected:**

```text
Got 401 -> stopped, reported that VOYAGE_API_KEY is missing/invalid.
```

---

## 9. Using `voyage_request` without `POST`

**Bad:**

```json
{ "name": "voyage_request", "arguments": { "path": "/embeddings", "body": { "input": "hi", "model": "voyage-3.5" } } }
```

**Why wrong:** Default `method` is `GET`; Voyage's `/embeddings` is a POST endpoint → error.

**Corrected:**

```json
{ "name": "voyage_request", "arguments": { "method": "POST", "path": "/embeddings", "body": { "input": "hi", "model": "voyage-3.5" } } }
```

---

## Summary

| Failure | Fix |
|---------|-----|
| Key exposed | Never print `pa-...` |
| `input_type` mismatch | Document at index, query at search |
| Inconsistent model/dimension | Identical across index/query |
| One call per item | Batch into one array |
| No rerank | Retrieve then `voyage_rerank` |
| Flat contextualized `inputs` | Array of arrays |
| Re-embedding unchanged text | Cache vectors |
| Blind `401` retry | Stop and fix the key |
| `voyage_request` without POST | Set `method: "POST"` |

See [skill-evaluation.md](skill-evaluation.md) and [reference/common-errors.md](../reference/common-errors.md).
