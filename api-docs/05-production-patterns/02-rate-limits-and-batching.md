# Rate Limits & Batching

> Maximize throughput while staying under Voyage's per-account limits: batch inputs, retry with backoff, and parallelize carefully.

## Rate limits

Voyage enforces per-account limits on **requests per minute (RPM)** and **tokens per minute (TPM)**. They vary by tier and increase as your account's usage history grows. Exceeding them returns `429`.

> **Note:** Treat exact RPM/TPM numbers as account-specific — check your dashboard. Design for backoff rather than hard-coding a rate.

## Batch within a request

Each `/embeddings` call accepts up to **1,000 texts**. One call of 1,000 is dramatically more efficient than 1,000 calls of one.

```python
import voyageai
vo = voyageai.Client()

def embed_all(texts, model="voyage-3.5", batch=128):
    out = []
    for i in range(0, len(texts), batch):
        out.extend(vo.embed(texts[i:i+batch], model=model, input_type="document").embeddings)
    return out
```

> **Note:** There is also a per-request **total-token** cap. If 1,000 long texts exceed it, you'll get a `400`/`422` — lower the batch size. A batch of ~128 is a safe default.

## Backoff on 429 / 5xx

```python
import time, random, voyageai
vo = voyageai.Client()  # SDK already retries; this shows the pattern manually

def embed_with_retry(texts, model="voyage-3.5", max_retries=5):
    for attempt in range(max_retries):
        try:
            return vo.embed(texts, model=model, input_type="document").embeddings
        except Exception:
            if attempt == max_retries - 1:
                raise
            time.sleep(min(2 ** attempt + random.random(), 30))
```

The official `voyageai` SDK retries transient errors automatically — prefer it.

## Controlled parallelism

Parallelism boosts throughput but can trip rate limits. Bound concurrency:

```python
import concurrent.futures as cf
import voyageai

vo = voyageai.Client()
batches = [texts[i:i+128] for i in range(0, len(texts), 128)]

def run(b):
    return vo.embed(b, model="voyage-3.5", input_type="document").embeddings

with cf.ThreadPoolExecutor(max_workers=4) as ex:   # modest concurrency
    results = list(ex.map(run, batches))
```

> **Warning:** Don't fan out to dozens of workers — you'll hit `429`s and waste retries. Start at 2–4 workers and increase only if you stay under limits.

## The Batch API (bulk, async, cheaper)

For one-time indexing of a large corpus where latency doesn't matter, the **Batch API** processes requests asynchronously (≈12-hour window) at a **~33% discount**. Ideal for initial corpus embedding; use the sync endpoint for live queries.

## Throughput checklist

- [ ] Batch ≤1,000 (≈128 default) texts per request.
- [ ] Use the SDK's built-in retries (or backoff manually).
- [ ] Bound concurrency (2–4 workers to start).
- [ ] Watch for `400` token-cap errors → smaller batches.
- [ ] Use Batch API for bulk indexing.
- [ ] Cache to avoid re-embedding.

## Related

- [Errors & rate limits](../02-api-reference/08-errors-and-rate-limits.md)
- [Cost & quantization](01-cost-and-quantization.md)
- [Tokenization & limits](../02-api-reference/07-tokenization-and-limits.md)
