import { describe, expect, it } from "vitest";

import { embedInputSchema } from "../src/schemas/embed.schema.js";
import { rerankInputSchema } from "../src/schemas/rerank.schema.js";
import { contextualizedInputSchema } from "../src/schemas/contextualized.schema.js";
import { multimodalInputSchema } from "../src/schemas/multimodal.schema.js";
import { requestInputSchema } from "../src/schemas/request.schema.js";

describe("embedInputSchema", () => {
  it("accepts a string and defaults model", () => {
    expect(embedInputSchema.parse({ input: "hi" }).model).toBe("voyage-3.5");
  });
  it("accepts an array input", () => {
    expect(embedInputSchema.safeParse({ input: ["a", "b"] }).success).toBe(true);
  });
  it("rejects an invalid output_dimension", () => {
    expect(
      embedInputSchema.safeParse({ input: "hi", output_dimension: 999 }).success,
    ).toBe(false);
  });
  it("rejects an invalid output_dtype", () => {
    expect(
      embedInputSchema.safeParse({ input: "hi", output_dtype: "f16" }).success,
    ).toBe(false);
  });
  it("fails without input", () => {
    expect(embedInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("rerankInputSchema", () => {
  it("requires query + documents and defaults model", () => {
    const p = rerankInputSchema.parse({
      query: "q",
      documents: ["a", "b"],
    });
    expect(p.model).toBe("rerank-2.5");
  });
  it("fails without documents", () => {
    expect(rerankInputSchema.safeParse({ query: "q" }).success).toBe(false);
  });
});

describe("contextualizedInputSchema", () => {
  it("accepts an array of chunk arrays", () => {
    const p = contextualizedInputSchema.parse({ inputs: [["c1", "c2"]] });
    expect(p.model).toBe("voyage-context-3");
  });
  it("rejects a flat array of strings", () => {
    expect(
      contextualizedInputSchema.safeParse({ inputs: ["c1", "c2"] }).success,
    ).toBe(false);
  });
});

describe("multimodalInputSchema", () => {
  it("accepts inputs with content parts", () => {
    const p = multimodalInputSchema.parse({
      inputs: [{ content: [{ type: "text", text: "hi" }] }],
    });
    expect(p.model).toBe("voyage-multimodal-3");
  });
  it("fails without inputs", () => {
    expect(multimodalInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("requestInputSchema", () => {
  it("defaults method to GET", () => {
    expect(requestInputSchema.parse({ path: "/embeddings" }).method).toBe("GET");
  });
  it("requires the path to start with '/'", () => {
    expect(requestInputSchema.safeParse({ path: "embeddings" }).success).toBe(false);
  });
});
