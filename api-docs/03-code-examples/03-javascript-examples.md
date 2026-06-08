# JavaScript Examples

> Node.js examples using the built-in `fetch` (Node 18+). No SDK required — Voyage is a plain JSON REST API.

## Setup

```bash
export VOYAGE_API_KEY="pa-...your-key..."
```

Node 18+ has `fetch` built in. Optionally `npm i dotenv` to load a `.env` file.

## A small reusable client

```javascript
const BASE = "https://api.voyageai.com/v1";

async function voyage(path, body) {
  const r = await fetch(`${BASE}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) {
    throw new Error(`Voyage ${r.status}: ${await r.text()}`);
  }
  return r.json();
}
```

## 1. Embeddings

```javascript
const data = await voyage("embeddings", {
  model: "voyage-3.5",
  input: ["first document", "second document"],
  input_type: "document",
});
console.log(data.data.length, data.data[0].embedding.length); // 2 1024
console.log("tokens:", data.usage.total_tokens);
```

## 2. Cosine similarity / search

```javascript
function dot(a, b) {
  return a.reduce((s, x, i) => s + x * b[i], 0); // vectors are normalized
}

const corpus = [
  "Voyage builds embedding models.",
  "Claude is an AI assistant by Anthropic.",
  "Paris is the capital of France.",
];

const docVecs = (
  await voyage("embeddings", { model: "voyage-3.5", input: corpus, input_type: "document" })
).data.map((d) => d.embedding);

const q = (
  await voyage("embeddings", { model: "voyage-3.5", input: "who makes embeddings?", input_type: "query" })
).data[0].embedding;

const scores = docVecs.map((v) => dot(v, q));
const best = scores.indexOf(Math.max(...scores));
console.log(corpus[best]); // Voyage builds embedding models.
```

## 3. Rerank

```javascript
const reranked = await voyage("rerank", {
  model: "rerank-2.5",
  query: "What is the capital of France?",
  documents: [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
    "The Eiffel Tower is in Paris.",
  ],
  top_k: 2,
  return_documents: true,
});
for (const r of reranked.data) {
  console.log(r.relevance_score.toFixed(3), "->", r.document);
}
```

## 4. Contextualized chunk embeddings

```javascript
const ctx = await voyage("contextualizedembeddings", {
  model: "voyage-context-3",
  inputs: [["Revenue rose.", "It grew 12% YoY.", "Margins held steady."]],
  input_type: "document",
});
const chunks = ctx.data[0].data;
console.log("chunk vectors:", chunks.length, "dim:", chunks[0].embedding.length);
```

## 5. Multimodal

```javascript
const mm = await voyage("multimodalembeddings", {
  model: "voyage-multimodal-3",
  inputs: [
    {
      content: [
        { type: "text", text: "a golden retriever puppy" },
        { type: "image_url", image_url: "https://example.com/puppy.jpg" },
      ],
    },
  ],
  input_type: "document",
});
console.log(mm.data[0].embedding.length); // 1024
```

## 6. Retry with exponential backoff

```javascript
async function voyageRetry(path, body, maxRetries = 5) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const r = await fetch(`https://api.voyageai.com/v1/${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (r.status === 429 || r.status >= 500) {
      const wait = Math.min(2 ** attempt * 1000 + Math.random() * 1000, 30000);
      await new Promise((res) => setTimeout(res, wait));
      continue;
    }
    if (!r.ok) throw new Error(`Voyage ${r.status}: ${await r.text()}`);
    return r.json();
  }
  throw new Error("exhausted retries");
}
```

## Related

- [TypeScript examples](04-typescript-examples.md)
- [cURL examples](01-curl-examples.md)
