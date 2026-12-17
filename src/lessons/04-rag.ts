import type { Lesson } from "./types";

const chunks = [
  ["c1", "Annual leave: employees get 18 days of paid leave…"],
  ["c2", "Sick leave: 12 paid sick days per calendar year…"],
  ["c3", "Remote work: up to 2 days per week with approval…"],
];

const PROMPT = `You are an HR assistant. Answer ONLY from the context.
If the answer is not in the context, say you don't know.

<context>
[c2] Sick leave: 12 paid sick days per calendar year.
     A medical note is needed after 2 consecutive days.
[c1] Annual leave: employees get 18 days of paid leave…
</context>

Question: How many sick days do I get?`;

export const rag: Lesson = {
  slug: "rag",
  number: 4,
  title: "RAG",
  question: "How do you make a model answer from your documents?",
  summary: "Retrieval-Augmented Generation: find the relevant chunks first, then hand them to the model.",
  minutes: 5,
  level: "intermediate",
  nodes: [
    { id: "docs", kind: "data", title: "HR policy", subtitle: "40-page PDF", x: 0, y: 0, w: 210 },
    { id: "chunker", kind: "process", title: "Chunker", subtitle: "cuts text into pieces", x: 290, y: 0, w: 230 },
    { id: "embed", kind: "model", title: "Embedding model", subtitle: "text → list of numbers", x: 600, y: 0, w: 210 },
    { id: "vdb", kind: "store", title: "Vector database", subtitle: "chunks + vectors", x: 900, y: 0, w: 250 },
    { id: "user", kind: "user", title: "Employee", subtitle: "asks a question", x: 0, y: 340, w: 210 },
    { id: "app", kind: "app", title: "Your app", subtitle: "code you write", x: 290, y: 340, w: 230 },
    { id: "llm", kind: "model", title: "LLM", subtitle: "writes the answer", x: 900, y: 340, w: 250 },
  ],
  edges: [
    { id: "docs-chunker", from: "docs", to: "chunker", label: "split" },
    { id: "chunker-embed", from: "chunker", to: "embed", label: "chunks" },
    { id: "embed-vdb", from: "embed", to: "vdb", label: "store" },
    { id: "user-app", from: "user", to: "app", label: "question" },
    { id: "app-embed", from: "app", to: "embed", label: "question → numbers" },
    { id: "vdb-app", from: "vdb", to: "app", label: "best chunks" },
    { id: "app-llm", from: "app", to: "llm", label: "prompt + context" },
    { id: "llm-app", from: "llm", to: "app", label: "answer" },
    { id: "app-user", from: "app", to: "user", label: "answer" },
  ],
  steps: [
    {
      title: "The model doesn't know your documents",
      tag: "concept",
      body: [
        "An employee asks about sick leave. A general AI model has never seen your company's HR policy, so all it can do is make a **believable-sounding guess**. That's a [[hallucination]] waiting to happen.",
        "Re-training the model every time a policy changes would be slow and expensive. [[RAG]] is the simpler fix: look up the right facts first, then hand them to the model.",
      ],
      analogy: "An open-book exam. Instead of answering from memory, the model gets to read the right page first.",
      nodes: {
        user: { tone: "active", lines: [{ text: "How many sick days do I get?", hl: true }] },
        llm: { tone: "warn", badge: "guessing", lines: [{ text: "\"Most companies offer around 10…\"", muted: true }] },
        docs: { tone: "dim" },
        chunker: { tone: "dim" },
        embed: { tone: "dim" },
        vdb: { tone: "dim" },
        app: { tone: "dim" },
      },
      edges: { "llm-app": "flow", "app-user": "flow" },
      inspector: { kind: "empty", title: "Retrieved context", note: "Nothing retrieved, so the model is on its own." },
    },
    {
      title: "Prepare: cut documents into chunks",
      tag: "action",
      body: [
        "Preparation (called **indexing**) happens once, ahead of time. First, long documents are cut into short passages called [[chunks|chunk]], usually a few paragraphs each.",
        "A chunk should be small enough to be about one thing, but big enough to make sense on its own.",
      ],
      analogy: "Cutting a textbook into index cards, one topic per card, so you can grab just the card you need.",
      nodes: {
        user: { tone: "dim", lines: null },
        llm: { tone: "dim", badge: null, lines: null },
        docs: { tone: "active" },
        chunker: { tone: "active", badge: "128 chunks", lines: chunks.map(([id, t], i) => ({ text: `${id}  ${t.slice(0, 26)}…`, mono: true, hl: i === 1 })) },
      },
      edges: { "llm-app": "idle", "app-user": "idle", "docs-chunker": "flow" },
      inspector: {
        kind: "table",
        title: "Chunks",
        columns: ["id", "text"],
        rows: chunks,
        note: "Showing 3 of 128 chunks.",
      },
    },
    {
      title: "Prepare: store every chunk as numbers",
      tag: "action",
      body: [
        "Each chunk goes through an [[embedding model]] (lesson 3) and becomes a list of numbers describing its meaning.",
        "These are saved in a [[vector database]], next to the original text and some [[metadata]] like the page number. Good free options to start with: pgvector on Supabase, or Chroma.",
      ],
      nodes: {
        docs: { tone: "done" },
        chunker: { tone: "done" },
        embed: { tone: "active", badge: "×128" },
        vdb: { tone: "active", badge: "128 rows", lines: [{ text: "c1 → [0.21, -0.07, …]", mono: true }, { text: "c2 → [0.64, 0.18, …]", mono: true }, { text: "c3 → [-0.11, 0.52, …]", mono: true }] },
      },
      edges: { "docs-chunker": "done", "chunker-embed": "flow", "embed-vdb": "flow" },
      inspector: {
        kind: "table",
        title: "vector_store",
        columns: ["id", "text", "embedding", "source"],
        rows: [
          ["c1", "Annual leave: 18 days…", "[0.21, -0.07, …]", "p.4"],
          ["c2", "Sick leave: 12 days…", "[0.64, 0.18, …]", "p.5"],
          ["c3", "Remote work: 2 days…", "[-0.11, 0.52, …]", "p.9"],
        ],
      },
    },
    {
      title: "Ask: turn the question into numbers",
      tag: "action",
      body: [
        "Now the live part. When the employee asks a question, your app turns the question into numbers using the **same** embedding model as the chunks.",
      ],
      nodes: {
        docs: { tone: "dim", badge: null },
        chunker: { tone: "dim", badge: null, lines: null },
        embed: { tone: "active", badge: "query" },
        vdb: { tone: "done", badge: "indexed" },
        user: { tone: "done", lines: [{ text: "How many sick days do I get?" }] },
        app: { tone: "active", lines: [{ text: "q → [0.61, 0.22, …]", mono: true, hl: true }] },
      },
      edges: { "docs-chunker": "idle", "chunker-embed": "idle", "embed-vdb": "idle", "user-app": "done", "app-embed": "flow" },
      inspector: { kind: "code", title: "Query vector", code: '"How many sick days do I get?"\n→ [0.61, 0.22, -0.04, ...]' },
    },
    {
      title: "Retrieve: find the matching chunks",
      tag: "action",
      body: [
        "The vector database finds the chunks whose meaning is **closest** to the question and returns the best few, called the [[top-k]] (here the top 2).",
        "This is the **R** in RAG: Retrieval.",
      ],
      nodes: {
        embed: { tone: "done", badge: null },
        vdb: { tone: "active", badge: "top 2", lines: [{ text: "c2  sick leave   0.84", mono: true, hl: true }, { text: "c1  annual leave 0.57", mono: true, hl: true }, { text: "c3  remote work  0.21", mono: true, muted: true }] },
        app: { lines: [{ text: "got 2 chunks", hl: true }] },
      },
      edges: { "app-embed": "done", "vdb-app": "flow" },
      inspector: {
        kind: "bars",
        title: "Similarity to question",
        format: "number",
        bars: [
          { label: "c2 · Sick leave", value: 0.84, hl: true },
          { label: "c1 · Annual leave", value: 0.57, hl: true },
          { label: "c3 · Remote work", value: 0.21 },
        ],
        note: "Example scores.",
      },
    },
    {
      title: "Augment: add the chunks to the prompt",
      tag: "action",
      body: [
        "Your app pastes the chunks it found into the [[prompt]], along with an instruction: answer **only** using this information.",
        "This is the **A** in RAG: Augmented. Giving each chunk a label like `[c2]` lets the model say where each fact came from.",
      ],
      nodes: {
        vdb: { tone: "done" },
        app: { tone: "active", badge: "building", lines: [{ text: "instructions" }, { text: "[c2] [c1] context", hl: true }, { text: "question" }] },
      },
      edges: { "vdb-app": "done" },
      inspector: { kind: "code", title: "Final prompt", code: PROMPT },
    },
    {
      title: "Generate: answer from real facts",
      tag: "action",
      body: [
        "Now the right facts sit inside the model's [[context]]. It writes its answer token by token (lesson 2), and the most likely answer is now the **correct** one.",
        "This is the **G** in RAG: Generation.",
      ],
      nodes: {
        app: { tone: "done", badge: null },
        llm: { tone: "active", badge: "grounded", lines: [{ text: "You get 12 paid sick days per year. A medical note is needed after 2 days in a row. [c2]", hl: true }] },
        user: { tone: "active" },
      },
      edges: { "app-llm": "flow", "llm-app": "flow", "app-user": "flow" },
      inspector: {
        kind: "code",
        title: "Answer",
        code: "You get 12 paid sick days per calendar year.\nA medical note is needed after 2 consecutive\ndays. [source: HR policy, p.5]",
      },
    },
    {
      title: "Retrieval quality is answer quality",
      tag: "insight",
      body: [
        "If the right chunk is never found, the model can't use it. Most RAG problems are **search** problems, not model problems.",
        "Things you can tune: chunk size, how many chunks to fetch, [[hybrid search]] (keywords + meaning), and [[reranking]]. Test your search on its own with a small list of questions and the chunks that should come back.",
      ],
      nodes: {
        llm: { tone: "done" },
        user: { tone: "done" },
        vdb: { tone: "warn", badge: "tune me" },
        chunker: { tone: "warn", badge: "tune me" },
      },
      edges: { "app-llm": "done", "llm-app": "done", "app-user": "done" },
      inspector: {
        kind: "table",
        title: "Retrieval eval (example)",
        columns: ["question", "expected", "hit@2"],
        rows: [
          ["sick days?", "c2", "✓"],
          ["WFH limit?", "c3", "✓"],
          ["notice period?", "c41", "✗"],
        ],
        highlight: [2],
        note: "One miss in three. Fix retrieval before you touch the prompt.",
      },
    },
  ],
};
