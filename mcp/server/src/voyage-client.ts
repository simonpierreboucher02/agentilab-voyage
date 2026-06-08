/**
 * Typed HTTP client for the Voyage AI API.
 *
 * Wraps the documented v1 endpoints using the global `fetch`. Each request is
 * wrapped with a timeout and a retry policy. Non-2xx responses (or bodies
 * carrying an `error`/`object:"error"` field) are converted into typed errors
 * via `mapHttpError`.
 *
 * Auth model (important): Voyage authenticates via an `Authorization: Bearer
 * <key>` HEADER (NOT a query-string parameter), where the key is prefixed
 * `pa-`. All endpoints (embeddings, rerank, contextualized & multimodal
 * embeddings) use POST with a JSON body.
 *
 * Error semantics: Voyage returns errors as `{"detail":"message"}` (or
 * `{"error":...}`) with a non-2xx status. We check `!response.ok` first.
 */

import type { Config } from "./config.js";
import {
  mapHttpError,
  VoyageTimeoutError,
  VoyageError,
} from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

/* -------------------------------------------------------------------------- */
/* Request/response types                                                      */
/* -------------------------------------------------------------------------- */

/** A JSON request body. Kept broad since the tool layer validates shapes. */
export type JsonBody = Record<string, unknown>;

export type HttpMethod = "GET" | "POST";

export interface GenericRequestParams {
  /** HTTP method (defaults to GET). */
  method?: HttpMethod;
  /** Endpoint path after the base URL, e.g. "/generation?id=gen-..." or "/completions". */
  path: string;
  /** JSON request body (POST only). */
  body?: JsonBody;
}

/**
 * Voyage responses are JSON objects (or, for listings, an object whose
 * `data` field is an array). We keep response types broad (`unknown`) and pass
 * results through untouched, since the tool layer serializes them verbatim for
 * the agent.
 */
export type VoyageRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export class VoyageClient {
  private readonly cfg: Config;

  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  /** Create text embeddings: POST /embeddings. */
  embeddings(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/embeddings", body);
  }

  /** Rerank documents against a query: POST /rerank. */
  rerank(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/rerank", body);
  }

  /** Contextualized chunk embeddings: POST /contextualizedembeddings. */
  contextualizedEmbeddings(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/contextualizedembeddings", body);
  }

  /** Multimodal (text + image) embeddings: POST /multimodalembeddings. */
  multimodalEmbeddings(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/multimodalembeddings", body);
  }

  /**
   * Generic passthrough to ANY Voyage endpoint not covered by a dedicated
   * method. `path` is the segment after the base URL, including its leading
   * slash. Defaults to GET (most Voyage endpoints are POST — pass method:"POST").
   */
  requestEndpoint(p: GenericRequestParams): Promise<unknown> {
    const method = p.method ?? "GET";
    const path = p.path.startsWith("/") ? p.path : `/${p.path}`;
    return this.request<unknown>(method, path, p.body);
  }

  /* ----------------------------- internals ------------------------------- */

  private buildHeaders(method: HttpMethod): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.cfg.apiKey}`,
      Accept: "application/json",
    };
    if (method === "POST") {
      headers["Content-Type"] = "application/json";
    }
    return headers;
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: JsonBody,
  ): Promise<T> {
    const url = `${this.cfg.baseUrl}${path}`;
    const headers = this.buildHeaders(method);
    const serializedBody =
      method === "POST" && body !== undefined ? JSON.stringify(body) : undefined;

    return withRetry(
      async () => {
        logger.debug("voyage request", { method, path });

        let response: Response;
        try {
          response = await withTimeout(
            `voyage ${method} ${path}`,
            this.cfg.timeoutMs,
            (signal) =>
              fetch(url, {
                method,
                signal,
                headers,
                ...(serializedBody !== undefined ? { body: serializedBody } : {}),
              }),
          );
        } catch (err) {
          if (err instanceof VoyageError) {
            throw err;
          }
          // AbortError from the timeout helper, or a network failure.
          if (err instanceof Error && err.name === "AbortError") {
            throw new VoyageTimeoutError(
              `Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`,
              { cause: err },
            );
          }
          throw new VoyageError(
            `Network error contacting Voyage ${path}: ${
              err instanceof Error ? err.message : String(err)
            }`,
            "network_error",
            { cause: err },
          );
        }

        const parsed = await this.parseBody(response);

        // 1) Non-2xx → map to a typed HTTP error.
        if (!response.ok) {
          throw mapHttpError(response.status, parsed);
        }

        // 2) Error-in-200: a body carrying `object:"error"` (or a top-level
        //    `error` field). Defensive — Voyage normally signals errors via
        //    HTTP status, but this guards against error payloads returned 200.
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          ((parsed as Record<string, unknown>).object === "error" ||
            (parsed as Record<string, unknown>).error)
        ) {
          throw mapHttpError(response.status, parsed);
        }

        logger.debug("voyage response", {
          method,
          path,
          status: response.status,
        });
        return parsed as T;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof VoyageError &&
          (err.code === "rate_limit_error" ||
            err.code === "server_error" ||
            err.code === "timeout_error" ||
            err.code === "network_error"),
      },
    );
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) {
      return undefined;
    }
    try {
      return JSON.parse(text);
    } catch {
      // Non-JSON body (rare); surface the raw text so error mapping can use it.
      return text;
    }
  }
}
