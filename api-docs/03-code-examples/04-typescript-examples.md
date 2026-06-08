# TypeScript Examples

> Typed Voyage clients with `fetch`. Includes interfaces for every request and response shape.

## Setup

```bash
npm i -D typescript @types/node
export VOYAGE_API_KEY="pa-...your-key..."
```

## Shared types

```typescript
const BASE = "https://api.voyageai.com/v1";

type InputType = "query" | "document";
type OutputDtype = "float" | "int8" | "uint8" | "binary" | "ubinary";
type OutputDimension = 256 | 512 | 1024 | 2048;

interface EmbeddingItem {
  object: "embedding";
  index: number;
  embedding: number[];
}

interface EmbeddingsResponse {
  object: "list";
  data: EmbeddingItem[];
  model: string;
  usage: { total_tokens: number };
}

interface RerankItem {
  index: number;
  relevance_score: number;
  document?: string;
}

interface RerankResponse {
  object: "list";
  data: RerankItem[];
  model: string;
  usage: { total_tokens: number };
}
```

## Typed request helper

```typescript
async function voyage<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${BASE}/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Voyage ${r.status}: ${await r.text()}`);
  return (await r.json()) as T;
}
```

## 1. Embeddings

```typescript
interface EmbedRequest {
  model: string;
  input: string | string[];
  input_type?: InputType;
  output_dimension?: OutputDimension;
  output_dtype?: OutputDtype;
  truncation?: boolean;
}

async function embed(req: EmbedRequest): Promise<number[][]> {
  const res = await voyage<EmbeddingsResponse>("embeddings", req);
  return res.data.map((d) => d.embedding);
}

const vectors = await embed({
  model: "voyage-3.5",
  input: ["first document", "second document"],
  input_type: "document",
});
console.log(vectors.length, vectors[0].length); // 2 1024
```

## 2. Rerank

```typescript
interface RerankRequest {
  model: string;
  query: string;
  documents: string[];
  top_k?: number;
  return_documents?: boolean;
  truncation?: boolean;
}

const reranked = await voyage<RerankResponse>("rerank", {
  model: "rerank-2.5",
  query: "What is the capital of France?",
  documents: ["Paris is the capital of France.", "Berlin is the capital of Germany."],
  top_k: 1,
  return_documents: true,
} satisfies RerankRequest);

console.log(reranked.data[0]); // { index, relevance_score, document }
```

## 3. Contextualized embeddings

```typescript
interface ContextualizedResponse {
  object: "list";
  data: { object: "list"; index: number; data: EmbeddingItem[] }[];
  model: string;
  usage: { total_tokens: number };
}

const ctx = await voyage<ContextualizedResponse>("contextualizedembeddings", {
  model: "voyage-context-3",
  inputs: [["Revenue rose.", "It grew 12% YoY.", "Margins held steady."]],
  input_type: "document",
});
console.log("chunks:", ctx.data[0].data.length);
```

## 4. Multimodal

```typescript
type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: string }
  | { type: "image_base64"; image_base64: string };

interface MultimodalRequest {
  model: string;
  inputs: { content: ContentPart[] }[];
  input_type?: InputType;
}

interface MultimodalResponse {
  object: "list";
  data: EmbeddingItem[];
  model: string;
  usage: { text_tokens: number; image_pixels: number; total_tokens: number };
}

const mm = await voyage<MultimodalResponse>("multimodalembeddings", {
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
} satisfies MultimodalRequest);

console.log(mm.data[0].embedding.length); // 1024
```

## 5. Cosine similarity util

```typescript
function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
```

## Related

- [JavaScript examples](03-javascript-examples.md)
- [All endpoints](../02-api-reference/09-all-endpoints.md)
