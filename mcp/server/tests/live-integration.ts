/**
 * Gated LIVE integration test for the Voyage AI MCP server.
 *
 * WARNING: This script makes REAL calls to the Voyage API (within Voyage's free
 * token allowance). It is intentionally NOT part of `npm test` so the default
 * suite stays offline, deterministic, and free. Run it explicitly:
 *
 *     VOYAGE_API_KEY=pa-... npm run test:live
 *
 * Behavior:
 *   - If VOYAGE_API_KEY is not set, it prints a skip notice and exits 0.
 *   - Otherwise it runs embed, rerank, contextualized, and multimodal checks,
 *     plus a validation-error check and a bad-key redaction check. Exits 1 on failure.
 */

import { loadConfig } from "../src/config.js";
import { VoyageClient } from "../src/voyage-client.js";
import { registerSecret } from "../src/utils/sanitize.js";
import {
  handleEmbed,
  handleRerank,
  handleContextualized,
  handleMultimodal,
} from "../src/tools.js";

const KEY = process.env.VOYAGE_API_KEY;

if (!KEY) {
  console.log(
    "test:live SKIPPED - VOYAGE_API_KEY is not set. " +
      "Set it to run live API checks: VOYAGE_API_KEY=pa-... npm run test:live",
  );
  process.exit(0);
}

let pass = 0;
let fail = 0;

function ok(label: string, cond: boolean, detail = ""): void {
  console.log(`  [${cond ? "PASS" : "FAIL"}] ${label} ${detail}`.trimEnd());
  cond ? pass++ : fail++;
}

function noLeak(label: string, payload: unknown): void {
  if (KEY && JSON.stringify(payload).includes(KEY)) {
    console.log(`  [FAIL] ${label}: API KEY LEAKED INTO OUTPUT`);
    fail++;
  }
}

function textOf(result: { content?: Array<{ text?: string }> }): string {
  return result?.content?.[0]?.text ?? "";
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  registerSecret(cfg.apiKey);
  const client = new VoyageClient(cfg);

  console.log("\n=== 1) voyage_embed ===");
  {
    const r = await handleEmbed(client, { input: ["hello world", "rag retrieval"], input_type: "document" });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: Array<{ embedding?: number[] }> };
      ok("got vectors", (d.data?.[0]?.embedding?.length ?? 0) > 0, `(dim ${d.data?.[0]?.embedding?.length}, n ${d.data?.length})`);
    }
    noLeak("embed", r);
  }

  console.log("\n=== 2) voyage_embed with output_dimension=256 ===");
  {
    const r = await handleEmbed(client, { input: "shrink me", model: "voyage-3-large", output_dimension: 256 });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: Array<{ embedding?: number[] }> };
      ok("dim is 256", d.data?.[0]?.embedding?.length === 256, `(dim ${d.data?.[0]?.embedding?.length})`);
    }
    noLeak("embed-256", r);
  }

  console.log("\n=== 3) voyage_rerank ===");
  {
    const r = await handleRerank(client, {
      query: "What is the capital of France?",
      documents: ["Paris is the capital of France.", "Berlin is in Germany.", "The Eiffel Tower is in Paris."],
      top_k: 2,
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 70)})`);
    noLeak("rerank", r);
  }

  console.log("\n=== 4) voyage_contextualized_embed ===");
  {
    const r = await handleContextualized(client, {
      inputs: [["The cat sat on the mat.", "It was very happy."]],
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("contextualized", r);
  }

  console.log("\n=== 5) voyage_multimodal_embed (text only) ===");
  {
    const r = await handleMultimodal(client, {
      inputs: [{ content: [{ type: "text", text: "a photo of a cat" }] }],
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 60)})`);
    noLeak("multimodal", r);
  }

  console.log("\n=== 6) validation error (no API call) ===");
  {
    const r = await handleEmbed(client, {} as unknown as { input: string });
    ok("isError true on missing input", r.isError === true);
    noLeak("validation", r);
  }

  console.log("\n=== 7) bad API key -> error, key redacted ===");
  {
    const bad = new VoyageClient({ ...cfg, apiKey: "pa-totally-invalid-key-00000000000000", maxRetries: 0 });
    const r = await handleEmbed(bad, { input: "x" });
    ok("isError true on bad key", r.isError === true);
    ok("invalid key redacted", !textOf(r).includes("pa-totally-invalid-key-00000000000000"));
  }

  console.log(`\n======== RESULT: ${pass} passed, ${fail} failed ========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("live test crashed:", err?.message ?? err);
  process.exit(1);
});
