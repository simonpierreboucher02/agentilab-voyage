# Prompt — RAG Pipeline Design

## Purpose

A reusable prompt that makes an agent design a sound retrieval-augmented generation pipeline with Voyage — choosing chunking, embedding, retrieval, reranking, and generation — while keeping `input_type` consistent and cost bounded.

## Reusable template

```text
Corpus: {{corpus_description}}        (size, doc length, content type)
Query pattern: {{query_pattern}}      (short questions | keyword | natural language)
Scale: {{scale}}                       (small <10k chunks | medium | large >1M)
Latency/cost posture: {{posture}}

Design the pipeline:
1. Chunking: choose chunk size; for long docs that reference earlier context,
   plan voyage_contextualized_embed instead of plain voyage_embed.
2. Embedding model: pick per content type (voyage-3.5 default; voyage-code-3 for code;
   voyage-4-large for quality). Decide output_dimension + output_dtype for the scale
   (large scale -> 512/256 + int8 or binary to cut storage).
3. Index: embed corpus with input_type "document", batched; store vectors + metadata.
4. Retrieve: embed query with input_type "query" (SAME model + dimension);
   ANN search for top-N (e.g. 50) candidates.
5. Rerank: voyage_rerank (rerank-2.5) over the N candidates; keep top_k (e.g. 5).
6. Generate: pass the reranked top_k to the LLM with a grounded-answer instruction.
7. Output the full plan: models, input_types, dimensions, N, top_k, and cost notes.

Rules:
- input_type "document" at index, "query" at search; never mix.
- Same embedding model + output_dimension for index and query.
- Always include a rerank stage before the LLM.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{corpus_description}}` | What's being indexed |
| `{{query_pattern}}` | How users will search |
| `{{scale}}` | Number of chunks / vectors |
| `{{posture}}` | Cost/latency preference |

## Example (filled)

```text
Corpus: 5,000 support articles, ~800 words each, general text.
Query pattern: natural-language questions.
Scale: small.
Latency/cost posture: balanced.
```

Plan: chunk to ~300-token passages; embed with `voyage-3.5` (1024-dim, float),
`input_type: "document"`, batched. Query with `voyage-3.5` 1024-dim, `input_type: "query"`,
ANN top-50, `voyage_rerank` (`rerank-2.5`) → top-5, then LLM answers from those 5.

## Bad

```text
Embed all docs and the query the same way, then send the top 50 straight to the LLM.
# input_type not split; no rerank; bloated, noisy context
```

## Good

```text
Index: voyage-3.5, input_type "document". Query: voyage-3.5, input_type "query".
Retrieve top-50, rerank (rerank-2.5) to top-5, then generate. Same model+dim both sides.
```

See [reference/best-practices.md](../reference/best-practices.md) and [recipes/rerank-results.md](../recipes/rerank-results.md).
