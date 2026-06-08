import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Voyage reranking (POST /rerank). Scores each document for
 * relevance to the query and returns them sorted by relevance. Extra fields
 * pass through verbatim.
 */
export const rerankInputSchema = z
  .object({
    query: z
      .string()
      .min(1, "query is required")
      .describe("The search query to rank the documents against."),
    documents: z
      .array(z.string().min(1))
      .min(1, "at least one document is required")
      .describe("The list of document strings to rerank."),
    model: modelField(
      "rerank-2.5",
      "Reranker model id: 'rerank-2.5' (default) or 'rerank-2.5-lite' (faster/cheaper).",
    ),
    top_k: z.coerce
      .number()
      .int("top_k must be an integer")
      .min(1)
      .optional()
      .describe("Return only the top K most relevant documents. Optional (returns all)."),
    return_documents: z
      .boolean()
      .optional()
      .describe("Include the document text in each result (not just the index/score). Optional."),
    truncation: z
      .boolean()
      .optional()
      .describe("Truncate inputs over the context limit instead of erroring. Optional."),
  })
  .passthrough();

export type RerankInput = z.infer<typeof rerankInputSchema>;
export const rerankInputRawShape = rerankInputSchema.shape;
