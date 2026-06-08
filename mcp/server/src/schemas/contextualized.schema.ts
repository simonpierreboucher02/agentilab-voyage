import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Voyage contextualized chunk embeddings
 * (POST /contextualizedembeddings). `inputs` is an array of documents, where
 * each document is an array of its chunk strings; each chunk is embedded with
 * awareness of the surrounding chunks. Extra fields pass through verbatim.
 */
export const contextualizedInputSchema = z
  .object({
    inputs: z
      .array(z.array(z.string().min(1)).min(1))
      .min(1, "at least one document (array of chunks) is required")
      .describe(
        "Array of documents; each document is an array of chunk strings, e.g. [[\"chunk 1\", \"chunk 2\"]].",
      ),
    model: modelField(
      "voyage-context-3",
      "Contextualized embedding model id, e.g. 'voyage-context-3'.",
    ),
    input_type: z
      .enum(["query", "document"])
      .optional()
      .describe("Optimize for 'query' or 'document'. Optional."),
    output_dimension: z
      .union([z.literal(256), z.literal(512), z.literal(1024), z.literal(2048)])
      .optional()
      .describe("Embedding dimension. Optional (defaults to native)."),
    output_dtype: z
      .enum(["float", "int8", "uint8", "binary", "ubinary"])
      .optional()
      .describe("Numeric type of the returned vectors. Optional."),
  })
  .passthrough();

export type ContextualizedInput = z.infer<typeof contextualizedInputSchema>;
export const contextualizedInputRawShape = contextualizedInputSchema.shape;
