import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { VoyageClient } from "../src/voyage-client.js";
import {
  VoyageAuthError,
  VoyageError,
  VoyageRateLimitError,
  VoyageTimeoutError,
} from "../src/errors.js";
import { registerSecret } from "../src/utils/sanitize.js";

const API_KEY = "pa-TESTtestTESTtest0123456789abcdef";
const BASE_URL = "https://api.voyageai.com/v1";

const CONFIG = {
  apiKey: API_KEY,
  baseUrl: BASE_URL,
  timeoutMs: 50,
  maxRetries: 2,
} as const;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const EMBED_RESPONSE = {
  object: "list",
  model: "voyage-3.5",
  data: [{ object: "embedding", index: 0, embedding: [0.1, 0.2, 0.3] }],
  usage: { total_tokens: 3 },
};

describe("VoyageClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    registerSecret(API_KEY);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("posts embeddings with a JSON body and a Bearer header", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, EMBED_RESPONSE));
    const client = new VoyageClient(CONFIG);
    const result = (await client.embeddings({
      input: ["hi"],
      model: "voyage-3.5",
    })) as typeof EMBED_RESPONSE;

    expect(result.data[0]?.embedding.length).toBe(3);
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      `Bearer ${API_KEY}`,
    );
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    );
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/embeddings`);
  });

  it("routes rerank/contextualized/multimodal to the right POST paths", async () => {
    fetchMock.mockImplementation(() => jsonResponse(200, { object: "list" }));
    const client = new VoyageClient(CONFIG);

    await client.rerank({ query: "q", documents: ["a"], model: "rerank-2.5" });
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/rerank`);

    await client.contextualizedEmbeddings({ inputs: [["a"]], model: "voyage-context-3" });
    expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
      `${BASE_URL}/contextualizedembeddings`,
    );

    await client.multimodalEmbeddings({ inputs: [], model: "voyage-multimodal-3" });
    expect(String(fetchMock.mock.calls[2]?.[0])).toBe(
      `${BASE_URL}/multimodalembeddings`,
    );
  });

  it("maps HTTP 401 to VoyageAuthError, reads {detail}, and never leaks the key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, { detail: `Provided API key ${API_KEY} is invalid.` }),
    );
    const client = new VoyageClient(CONFIG);
    let captured: unknown;
    try {
      await client.embeddings({ input: "x" });
    } catch (err) {
      captured = err;
    }
    expect(captured).toBeInstanceOf(VoyageAuthError);
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      err: captured,
      details: (captured as VoyageError).details,
    });
    expect(serialized).not.toContain(API_KEY);
  });

  it("extracts a validation {detail:[{msg,loc}]} message (422)", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(422, { detail: [{ loc: ["body", "input"], msg: "field required" }] }),
    );
    const client = new VoyageClient({ ...CONFIG, maxRetries: 0 });
    let msg = "";
    try {
      await client.embeddings({});
    } catch (err) {
      msg = (err as Error).message;
    }
    expect(msg).toContain("field required");
  });

  it("retries HTTP 429 and throws VoyageRateLimitError after maxRetries", async () => {
    const limited = () => jsonResponse(429, { detail: "rate limit exceeded" });
    fetchMock
      .mockResolvedValueOnce(limited())
      .mockResolvedValueOnce(limited())
      .mockResolvedValueOnce(limited());
    const client = new VoyageClient(CONFIG);
    await expect(client.embeddings({ input: "x" })).rejects.toBeInstanceOf(
      VoyageRateLimitError,
    );
    expect(fetchMock).toHaveBeenCalledTimes(CONFIG.maxRetries + 1);
  });

  it("throws VoyageTimeoutError when the request aborts", async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const err = new Error("aborted");
          err.name = "AbortError";
          reject(err);
        });
      });
    });
    const client = new VoyageClient({ ...CONFIG, maxRetries: 0 });
    await expect(client.embeddings({ input: "x" })).rejects.toBeInstanceOf(
      VoyageTimeoutError,
    );
  });
});
