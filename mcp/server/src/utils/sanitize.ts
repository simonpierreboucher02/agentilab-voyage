/**
 * Secret-redaction helpers shared by the logger and error mapping so that
 * Voyage AI API keys never leak into logs or tool responses.
 *
 * Voyage authenticates via an `Authorization: Bearer <key>` header. Keys are
 * prefixed `pa-` followed by an opaque token, so the primary leak vectors are
 * stray `Bearer <token>` strings, `pa-...` keys, and the exact configured key
 * value (registered via {@link registerSecret}).
 */

// Voyage secret keys (prefixed `pa-`).
const VOYAGE_KEY_RE = /pa-[A-Za-z0-9_-]{16,}/g;
// `Bearer <token>` substrings (the Voyage auth mechanism).
const BEARER_RE = /(Bearer\s+)[A-Za-z0-9._-]+/gi;
// Long opaque token-like strings (defensive catch-all).
const TOKEN_RE = /\b[A-Za-z0-9]{28,}\b/g;

const REDACTED = "[REDACTED]";

/**
 * The exact API key value, registered at startup so it is always redacted from
 * any output regardless of length/pattern. Set via {@link registerSecret}.
 */
let knownSecret: string | undefined;

/** Register the live API key so it is always masked in output. */
export function registerSecret(secret: string | undefined): void {
  knownSecret = secret && secret.length >= 8 ? secret : undefined;
}

/** Field names whose values should always be redacted. */
const SENSITIVE_KEY_RE =
  /(api[-_]?key|apikey|authorization|token|secret|password|bearer)/i;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Masks the configured API key, `Bearer <token>` substrings, and long
 * token-like strings within a free-form string.
 */
export function redact(input: string): string {
  if (typeof input !== "string") {
    return input;
  }
  let out = input;
  if (knownSecret) {
    out = out.replace(new RegExp(escapeRegExp(knownSecret), "g"), REDACTED);
  }
  return out
    .replace(BEARER_RE, `$1${REDACTED}`)
    .replace(VOYAGE_KEY_RE, REDACTED)
    .replace(TOKEN_RE, REDACTED);
}

/**
 * Deep-clones a value, redacting any string content and any field whose key
 * name looks like a credential. Safe to call on errors, params, or responses
 * before logging.
 */
export function redactObject<T>(obj: T, seen = new WeakSet<object>()): T {
  if (obj == null) {
    return obj;
  }

  if (typeof obj === "string") {
    return redact(obj) as unknown as T;
  }

  if (typeof obj !== "object") {
    return obj;
  }

  // Guard against circular references.
  if (seen.has(obj as object)) {
    return obj;
  }
  seen.add(obj as object);

  if (Array.isArray(obj)) {
    return obj.map((item) => redactObject(item, seen)) as unknown as T;
  }

  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (SENSITIVE_KEY_RE.test(key)) {
      out[key] = REDACTED;
    } else {
      out[key] = redactObject(value, seen);
    }
  }
  return out as unknown as T;
}

/**
 * Returns a redacted deep clone of `obj` suitable for emitting to clients or
 * logs. Alias of {@link redactObject} with a clearer call-site name.
 */
export function sanitizeOutput<T>(obj: T): T {
  return redactObject(obj);
}
