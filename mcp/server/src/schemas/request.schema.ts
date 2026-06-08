import { z } from "zod";

const PATH_RE = /^\/[A-Za-z0-9._/?=&-]*$/;

/**
 * Input schema for the generic Voyage passthrough tool. Reaches ANY v1
 * endpoint. The path is validated to a safe shape (must start with "/", no
 * protocol or traversal) so only `${baseUrl}<path>` can be called. Query
 * strings are allowed (e.g. "/generation?id=gen-...").
 */
export const requestInputSchema = z.object({
  method: z
    .enum(["GET", "POST"])
    .default("GET")
    .describe("HTTP method: 'GET' (default) for retrieval, 'POST' for endpoints with a body."),
  path: z
    .string()
    .min(1, "path is required")
    .max(500)
    .refine((s) => PATH_RE.test(s), {
      message:
        "Invalid path. Must start with '/' and contain only URL-safe characters, e.g. '/generation?id=gen-...' or '/completions'.",
    })
    .describe(
      "Voyage v1 endpoint path after the base URL, starting with '/'. Examples: '/generation?id=gen-...', '/completions'.",
    ),
  body: z
    .record(z.unknown())
    .optional()
    .describe("JSON request body for POST endpoints. Optional."),
});

export type RequestInput = z.infer<typeof requestInputSchema>;
export const requestInputRawShape = requestInputSchema.shape;
