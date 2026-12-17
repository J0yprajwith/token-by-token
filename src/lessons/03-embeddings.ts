import type { Lesson } from "./types";

const PETS = "pets";
const MONEY = "money";

const basePoints = [
  { label: "My dog loves long walks", x: 14, y: 18, group: PETS },
  { label: "Tips for training a puppy", x: 22, y: 30, group: PETS },
  { label: "How to build a monthly budget", x: 52, y: 52, group: MONEY },
  { label: "Saving money on groceries", x: 46, y: 62, group: MONEY },
];

export const embeddings: Lesson = {
  slug: "embeddings",
  number: 3,
  title: "Embeddings",
  question: "How can a computer tell two sentences mean the same thing?",
  summary: "Turn text into coordinates where similar meanings land close together, then measure the distance.",
  minutes: 4,
  level: "beginner",
  nodes: [
    { id: "texts", kind: "data", title: "Your texts", subtitle: "4 short documents", x: 0, y: 0, w: 260 },
    { id: "query", kind: "user", title: "Search box", subtitle: "a user's query", x: 0, y: 300, w: 260 },
    { id: "embed", kind: "model", title: "Embedding model", subtitle: "text → list of numbers", x: 360, y: 120, w: 220 },
    { id: "vectors", kind: "store", title: "Vectors", subtitle: "same length for every text", x: 680, y: 60, w: 270 },
  ],
  edges: [
    { id: "texts-embed", from: "texts", to: "embed" },
    { id: "query-embed", from: "query", to: "embed" },
    { id: "embed-vectors", from: "embed", to: "vectors", label: "numbers" },
  ],
  steps: [
    {
      title: "Meaning needs to become numbers",
      tag: "concept",
      body: [
        "Normal keyword search matches exact letters. It can't tell that **dog** and **puppy** are related, because the words look nothing alike.",
        "To compare **meaning**, we need a way to turn each text into numbers that capture what it means, not how it's spelled.",
      ],
      nodes: {
        texts: {
          tone: "active",
          lines: basePoints.map((p) => ({ text: p.label })),
        },
        query: { tone: "dim" },
        embed: { tone: "dim" },
        vectors: { tone: "dim" },
      },
      inspector: { kind: "empty", title: "Meaning map", note: "Nothing turned into numbers yet." },
    },
    {
      title: "An embedding model makes a vector",
      tag: "action",
      body: [
        "An [[embedding model]] reads a piece of text and outputs a [[vector]]: simply a list of numbers, usually a few hundred to a few thousand long. This list is called an [[embedding]].",
        "A short tweet and a long paragraph both come out as lists of the **same length**. That's what makes them easy to compare.",
      ],
      analogy: "GPS coordinates for meaning. A place gets 2 numbers (latitude, longitude). A sentence gets hundreds.",
      nodes: {
        texts: { tone: "done" },
        embed: { tone: "active", badge: "encoding" },
        vectors: {
          tone: "active",
          lines: [
            { text: "[ 0.12, -0.48,  0.03, …]", mono: true },
            { text: "[ 0.15, -0.41,  0.09, …]", mono: true },
            { text: "[-0.33,  0.27, -0.12, …]", mono: true },
            { text: "[-0.29,  0.31, -0.05, …]", mono: true },
          ],
        },
      },
      edges: { "texts-embed": "flow", "embed-vectors": "flow" },
      inspector: {
        kind: "code",
        title: "One vector",
        code: '"Tips for training a puppy"\n→ [0.15, -0.41, 0.09, 0.77, -0.02,\n   0.31, ... 762 more numbers]',
        note: "Example values. A model that outputs 768 numbers always outputs exactly 768, for any text.",
      },
    },
    {
      title: "Similar meaning, close together",
      tag: "concept",
      body: [
        "Picture each list of numbers as a dot on a map. The embedding model was trained so that texts with **similar meaning land close together**.",
        "The pet sentences end up in one corner. The money sentences end up in another.",
      ],
      analogy: "A library where books on the same topic sit on the same shelf, even if their titles share no words.",
      nodes: { embed: { tone: "done", badge: null }, vectors: { tone: "done" } },
      edges: { "texts-embed": "done", "embed-vectors": "done" },
      inspector: {
        kind: "scatter",
        title: "Meaning map",
        points: basePoints,
        note: "Real embeddings have hundreds of numbers, not 2. This flat map is a simplified sketch so you can see the idea.",
      },
    },
    {
      title: "Embed the search query too",
      tag: "action",
      body: [
        "Someone searches for **teaching my puppy to sit**. We turn that into numbers with the **same** embedding model.",
        "This matters: always use the same model for your documents and your searches. Numbers from two different models are like two different map systems and can't be compared.",
      ],
      nodes: {
        query: { tone: "active", lines: [{ text: "teaching my puppy to sit", hl: true }] },
        embed: { tone: "active", badge: "encoding" },
        texts: { tone: "dim" },
      },
      edges: { "query-embed": "flow", "embed-vectors": "flow", "texts-embed": "idle" },
      inspector: {
        kind: "scatter",
        title: "Meaning map",
        points: [...basePoints, { label: "query", x: 24, y: 20, query: true }],
        note: "The search lands right next to the pet sentences.",
      },
    },
    {
      title: "Measure how close",
      tag: "action",
      body: [
        "To measure how close two dots are, we use a score called [[cosine similarity]]. It runs from 0 (unrelated) to 1 (same meaning).",
        "Sort every document by that score, highest first, and you have search results.",
      ],
      nodes: { embed: { tone: "done", badge: null }, vectors: { tone: "active", badge: "compare" } },
      edges: { "query-embed": "done", "embed-vectors": "done" },
      inspector: {
        kind: "bars",
        title: "Cosine similarity to the query",
        format: "number",
        bars: [
          { label: "Tips for training a puppy", value: 0.82, hl: true },
          { label: "My dog loves long walks", value: 0.61, hl: true },
          { label: "Saving money on groceries", value: 0.12 },
          { label: "How to build a monthly budget", value: 0.08 },
        ],
        note: "Example scores.",
      },
    },
    {
      title: "Meaning, not keywords",
      tag: "insight",
      body: [
        "**My dog loves long walks** shares zero words with the search, yet it ranks second. This is called [[semantic search]].",
        "The same idea powers recommendations (\"you might also like…\"), finding duplicates, grouping similar items and, most importantly, [[RAG]]. That's the next lesson.",
      ],
      nodes: {
        texts: { tone: "idle", lines: basePoints.map((p, i) => ({ text: p.label, hl: i < 2, muted: i >= 2 })) },
        vectors: { tone: "done", badge: "top 2" },
      },
      inspector: {
        kind: "scatter",
        title: "Meaning map",
        points: [
          ...basePoints.map((p, i) => ({ ...p, hl: i < 2 })),
          { label: "query", x: 24, y: 20, query: true },
        ],
      },
    },
  ],
};
