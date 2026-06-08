import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Voyage text embeddings (POST /embeddings). Accepts a single
 * string or an array of strings as `input`. Extra fields pass through verbatim.
 */
export const embedInputSchema = z
  .object({
    input: z
      .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
      .describe("Text to embed: a single string or an array of strings (batch)."),
    model: modelField(
      "voyage-3.5",
      "Embedding model id, e.g. 'voyage-3.5' (default), 'voyage-4-large', 'voyage-4', 'voyage-4-lite', 'voyage-code-3' (code), 'voyage-finance-2', 'voyage-law-2'.",
    ),
    input_type: z
      .enum(["query", "document"])
      .optional()
      .describe(
        "Optimize embeddings for retrieval: 'query' for search queries, 'document' for indexed content. Optional (omit for symmetric use).",
      ),
    output_dimension: z
      .union([z.literal(256), z.literal(512), z.literal(1024), z.literal(2048)])
      .optional()
      .describe(
        "Embedding dimension (voyage-4 series & voyage-code-3 support 256/512/1024/2048). Defaults to the model's native dimension.",
      ),
    output_dtype: z
      .enum(["float", "int8", "uint8", "binary", "ubinary"])
      .optional()
      .describe(
        "Numeric type of the returned vectors: 'float' (default), 'int8', 'uint8', 'binary', or 'ubinary' (quantized).",
      ),
    truncation: z
      .boolean()
      .optional()
      .describe("Truncate inputs over the context limit instead of erroring. Optional."),
  })
  .passthrough();

export type EmbedInput = z.infer<typeof embedInputSchema>;
export const embedInputRawShape = embedInputSchema.shape;
