import { z } from "zod";
import { modelField } from "./common.js";

/**
 * Input schema for Voyage multimodal embeddings (POST /multimodalembeddings).
 * `inputs` is an array of objects, each with a `content` array of parts. A part
 * is { type: "text", text } or { type: "image_url", image_url } or
 * { type: "image_base64", image_base64 }. Extra fields pass through verbatim.
 */
export const multimodalInputSchema = z
  .object({
    inputs: z
      .array(
        z.object({
          content: z
            .array(z.record(z.unknown()))
            .min(1)
            .describe(
              "Content parts: { type:'text', text } and/or { type:'image_url', image_url } / { type:'image_base64', image_base64 }.",
            ),
        }),
      )
      .min(1, "at least one input is required")
      .describe("Array of inputs, each a { content: [...] } object mixing text and images."),
    model: modelField(
      "voyage-multimodal-3",
      "Multimodal embedding model id, e.g. 'voyage-multimodal-3' or 'voyage-multimodal-3.5'.",
    ),
    input_type: z
      .enum(["query", "document"])
      .optional()
      .describe("Optimize for 'query' or 'document'. Optional."),
    truncation: z
      .boolean()
      .optional()
      .describe("Truncate over-long inputs instead of erroring. Optional."),
  })
  .passthrough();

export type MultimodalInput = z.infer<typeof multimodalInputSchema>;
export const multimodalInputRawShape = multimodalInputSchema.shape;
