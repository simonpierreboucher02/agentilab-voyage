import { describe, expect, it, vi } from "vitest";

import {
  handleEmbed,
  handleRerank,
  handleContextualized,
  handleMultimodal,
  handleRequest,
} from "../src/tools.js";
import type { VoyageClient } from "../src/voyage-client.js";

const API_KEY = "pa-TESTtestTESTtest0123456789abcdef";

const EMBED_RESPONSE = {
  object: "list",
  model: "voyage-3.5",
  data: [{ object: "embedding", index: 0, embedding: [0.1, 0.2, 0.3] }],
  usage: { total_tokens: 3 },
};
const RERANK_RESPONSE = {
  object: "list",
  model: "rerank-2.5",
  data: [
    { index: 0, relevance_score: 0.88 },
    { index: 2, relevance_score: 0.6 },
  ],
  usage: { total_tokens: 30 },
};
const CTX_RESPONSE = { object: "list", model: "voyage-context-3", data: [], usage: {} };
const MM_RESPONSE = {
  object: "list",
  model: "voyage-multimodal-3",
  data: [{ object: "embedding", index: 0, embedding: [0.1] }],
};

function mockClient(overrides: Partial<VoyageClient> = {}): VoyageClient {
  return {
    embeddings: vi.fn().mockResolvedValue(EMBED_RESPONSE),
    rerank: vi.fn().mockResolvedValue(RERANK_RESPONSE),
    contextualizedEmbeddings: vi.fn().mockResolvedValue(CTX_RESPONSE),
    multimodalEmbeddings: vi.fn().mockResolvedValue(MM_RESPONSE),
    requestEndpoint: vi.fn().mockResolvedValue({ ok: true }),
    ...overrides,
  } as unknown as VoyageClient;
}

describe("handleEmbed", () => {
  it("embeds a string and defaults the model", async () => {
    const client = mockClient();
    const result = await handleEmbed(client, { input: "hello" });
    expect(result.isError).toBeFalsy();
    expect(client.embeddings).toHaveBeenCalledWith(
      expect.objectContaining({ input: "hello", model: "voyage-3.5" }),
    );
  });

  it("accepts an array input and passes input_type/output_dimension", async () => {
    const client = mockClient();
    await handleEmbed(client, {
      input: ["a", "b"],
      input_type: "document",
      output_dimension: 256,
    });
    expect(client.embeddings).toHaveBeenCalledWith(
      expect.objectContaining({ input_type: "document", output_dimension: 256 }),
    );
  });

  it("rejects an empty input", async () => {
    const client = mockClient();
    const result = await handleEmbed(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.embeddings).not.toHaveBeenCalled();
  });

  it("never leaks the api key", async () => {
    const client = mockClient({
      embeddings: vi
        .fn()
        .mockRejectedValue(new Error(`boom Authorization: Bearer ${API_KEY}`)) as never,
    });
    const result = await handleEmbed(client, { input: "hi" });
    expect(JSON.stringify(result)).not.toContain(API_KEY);
  });
});

describe("handleRerank", () => {
  it("reranks documents", async () => {
    const client = mockClient();
    const result = await handleRerank(client, {
      query: "capital of France",
      documents: ["Paris is the capital.", "Berlin is in Germany."],
      top_k: 1,
    });
    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("relevance_score");
    expect(client.rerank).toHaveBeenCalledWith(
      expect.objectContaining({ model: "rerank-2.5", top_k: 1 }),
    );
  });

  it("requires documents", async () => {
    const client = mockClient();
    const result = await handleRerank(client, { query: "x" } as never);
    expect(result.isError).toBe(true);
    expect(client.rerank).not.toHaveBeenCalled();
  });
});

describe("handleContextualized", () => {
  it("embeds an array of chunk arrays", async () => {
    const client = mockClient();
    const result = await handleContextualized(client, {
      inputs: [["chunk 1", "chunk 2"]],
    });
    expect(result.isError).toBeFalsy();
    expect(client.contextualizedEmbeddings).toHaveBeenCalledWith(
      expect.objectContaining({ model: "voyage-context-3" }),
    );
  });

  it("rejects a flat string array", async () => {
    const client = mockClient();
    const result = await handleContextualized(client, {
      inputs: ["not nested"],
    } as never);
    expect(result.isError).toBe(true);
    expect(client.contextualizedEmbeddings).not.toHaveBeenCalled();
  });
});

describe("handleMultimodal", () => {
  it("embeds content parts", async () => {
    const client = mockClient();
    const result = await handleMultimodal(client, {
      inputs: [{ content: [{ type: "text", text: "a cat" }] }],
    });
    expect(result.isError).toBeFalsy();
    expect(client.multimodalEmbeddings).toHaveBeenCalledWith(
      expect.objectContaining({ model: "voyage-multimodal-3" }),
    );
  });

  it("requires inputs", async () => {
    const client = mockClient();
    const result = await handleMultimodal(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.multimodalEmbeddings).not.toHaveBeenCalled();
  });
});

describe("handleRequest", () => {
  it("forwards method/path/body", async () => {
    const client = mockClient();
    const result = await handleRequest(client, {
      method: "POST",
      path: "/embeddings",
      body: { input: ["hi"], model: "voyage-3.5" },
    });
    expect(result.isError).toBeFalsy();
    expect(client.requestEndpoint).toHaveBeenCalledWith(
      expect.objectContaining({ method: "POST", path: "/embeddings" }),
    );
  });

  it("rejects a path without a leading slash", async () => {
    const client = mockClient();
    const result = await handleRequest(client, { path: "embeddings" } as never);
    expect(result.isError).toBe(true);
    expect(client.requestEndpoint).not.toHaveBeenCalled();
  });
});
