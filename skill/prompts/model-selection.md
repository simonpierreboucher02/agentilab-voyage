# Prompt — Model Selection

## Purpose

A reusable prompt that drives an agent to select the right Voyage model for a retrieval task — matching the model to the content type, quality/cost posture, and dimension budget — instead of guessing.

## Reusable template

```text
Task: {{task_description}}
Constraints:
- Content type: {{content_type}}        (general text | code | finance | legal | text+image)
- Stage: {{stage}}                       (embed-documents | embed-query | rerank | contextualized)
- Quality vs cost: {{posture}}           (cheapest | balanced | quality first)
- Storage budget: {{dimension_budget}}   (small | default | large)

Do this:
1. Pick the tool by stage:
   - embed-documents / embed-query -> voyage_embed
   - rerank                        -> voyage_rerank
   - contextualized (long docs)    -> voyage_contextualized_embed
   - text+image                    -> voyage_multimodal_embed
2. Pick the model by content_type:
   - general text -> voyage-3.5 (balanced) or voyage-4-large (quality)
   - code         -> voyage-code-3
   - finance      -> voyage-finance-2
   - legal        -> voyage-law-2
   - text+image   -> voyage-multimodal-3
   - rerank       -> rerank-2.5 (or rerank-2.5-lite if posture == cheapest)
3. Set input_type: "document" for corpus, "query" for search strings.
4. Set output_dimension per dimension_budget (small -> 256/512, default -> 1024, large -> 2048).
5. Output: chosen tool + model, input_type, output_dimension, and why.
Rule: use the SAME model + output_dimension for indexing and querying.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{task_description}}` | What the retrieval system must do |
| `{{content_type}}` | Kind of content being embedded |
| `{{stage}}` | Which pipeline stage this call is |
| `{{posture}}` | Cost vs quality preference |
| `{{dimension_budget}}` | Storage/latency budget for vectors |

## Example (filled)

```text
Task: Build code search over a repository.
Constraints:
- Content type: code
- Stage: embed-documents
- Quality vs cost: balanced
- Storage budget: small
```

Expected selection: `voyage_embed` with `model: "voyage-code-3"`, `input_type: "document"`, `output_dimension: 512`. Query side must reuse `voyage-code-3` + 512 with `input_type: "query"`.

## Bad

```text
Use voyage to embed everything.   # no model, no input_type, no dimension, inconsistent across stages
```

## Good

```text
Chosen: voyage_embed, model voyage-code-3 (code content), input_type "document",
output_dimension 512 (small budget). Query side reuses the same model + dimension
with input_type "query".
```

See [reference/models.md](../reference/models.md) and [reference/parameters.md](../reference/parameters.md).
