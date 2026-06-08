import { z } from "zod";

/**
 * Shared, reusable Zod field builders so every tool validates input the same
 * way. Centralizing these keeps validation robust and consistent across
 * endpoints.
 */

/** A required model identifier with a caller-chosen default. */
export function modelField(def: string, description: string) {
  return z
    .string()
    .min(1, "model is required")
    .default(def)
    .describe(description);
}

/** A bounded sampling temperature (0..2). */
export function temperatureField() {
  return z.coerce
    .number()
    .min(0, "temperature must be >= 0")
    .max(2, "temperature must be <= 2")
    .optional()
    .describe("Sampling temperature 0-2. Higher is more random. Optional.");
}

/** A positive-integer token cap. */
export function maxTokensField(name: string) {
  return z.coerce
    .number()
    .int(`${name} must be an integer`)
    .min(1, `${name} must be >= 1`)
    .optional()
    .describe(`Maximum number of tokens to generate. Optional.`);
}
