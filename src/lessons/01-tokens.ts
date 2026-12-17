import type { Lesson } from "./types";

const pieces = [
  { text: "Un", sub: "1844" },
  { text: "believ", sub: "9021" },
  { text: "able", sub: "481" },
  { text: " pizza", sub: "23707" },
  { text: "!", sub: "0" },
];

export const tokens: Lesson = {
  slug: "tokens",
  number: 1,
  title: "Tokens",
  question: "What does a model actually read?",
  summary: "Your text is chopped into pieces and turned into numbers before any model sees it.",
  minutes: 3,
  level: "beginner",
  nodes: [
    { id: "you", kind: "user", title: "You", subtitle: "type a message", x: 0, y: 40, w: 220 },
    { id: "tok", kind: "process", title: "Tokenizer", subtitle: "text → pieces → IDs", x: 320, y: 40, w: 240 },
    { id: "vocab", kind: "store", title: "Vocabulary", subtitle: "fixed list of pieces", x: 320, y: 300, w: 240 },
    { id: "model", kind: "model", title: "Language model", subtitle: "understands only numbers", x: 660, y: 40, w: 240 },
  ],
  edges: [
    { id: "you-tok", from: "you", to: "tok", label: "raw text" },
    { id: "tok-vocab", from: "tok", to: "vocab", label: "look up" },
    { id: "tok-model", from: "tok", to: "model", label: "token IDs" },
  ],
  steps: [
    {
      title: "Models don't read letters",
      tag: "concept",
      body: [
        "You type a message to an AI chatbot. It feels like the [[model]] reads it the way you do, letter by letter. It doesn't.",
        "First, your text goes through a [[tokenizer]]: a small, simple program that prepares text for the model.",
      ],
      analogy: "A translator at the door who turns your words into a code the model understands.",
      nodes: {
        you: { tone: "active", lines: [{ text: "Unbelievable pizza!", hl: true }] },
        tok: { tone: "dim" },
        vocab: { tone: "dim" },
        model: { tone: "dim", badge: "waiting" },
      },
      inspector: { kind: "empty", title: "Tokens", note: "No tokens yet. The text hasn't been split." },
    },
    {
      title: "Text is cut into tokens",
      tag: "action",
      body: [
        "The tokenizer cuts the text into small pieces called [[tokens|token]]. Common words are usually one token. Longer or rarer words get split into smaller, familiar parts.",
        "Look closely: the space before pizza is part of the token. `\" pizza\"` (with a space) and `\"pizza\"` count as different tokens.",
      ],
      analogy: "LEGO bricks. A few thousand standard pieces can build any word, even words the model has never seen.",
      nodes: {
        you: { tone: "done" },
        tok: { tone: "active", badge: "splitting", chips: pieces.map(({ text }) => ({ text, hl: true })) },
      },
      edges: { "you-tok": "flow" },
      inspector: {
        kind: "chips",
        title: "Tokens",
        chips: pieces.map(({ text }) => ({ text })),
        note: "These splits are just an example. Each AI company has its own tokenizer, so the exact pieces differ.",
      },
    },
    {
      title: "Each token becomes a number",
      tag: "action",
      body: [
        "The tokenizer has a [[vocabulary]]: a fixed list of every token it knows, each with an ID number. It usually holds tens of thousands to a few hundred thousand entries.",
        "Each piece of your text is swapped for its ID number.",
      ],
      analogy: "A dictionary where every word has a page number, and you send the page numbers instead of the words.",
      nodes: {
        tok: { badge: "encoding", chips: pieces },
        vocab: {
          tone: "active",
          lines: [
            { text: "… 480 \"ing\"", mono: true, muted: true },
            { text: "481  \"able\"", mono: true, hl: true },
            { text: "… 9021 \"believ\"", mono: true, hl: true },
            { text: "… 23707 \" pizza\"", mono: true, hl: true },
          ],
        },
      },
      edges: { "you-tok": "done", "tok-vocab": "flow" },
      inspector: {
        kind: "table",
        title: "Token → ID",
        columns: ["token", "id"],
        rows: pieces.map((p) => [JSON.stringify(p.text), p.sub]),
        highlight: [0, 1, 2, 3, 4],
        note: "The ID numbers are made up for this demo, but the idea is exactly right: one whole number per token.",
      },
    },
    {
      title: "The model only sees numbers",
      tag: "action",
      body: [
        "What actually goes into the model is just a list of whole numbers. From here on, everything the model does is math.",
        "The model never sees the letters `p-i-z-z-a`. It only sees the number `23707`.",
      ],
      nodes: {
        tok: { tone: "done", badge: "done" },
        vocab: { tone: "done" },
        model: { tone: "active", badge: "input", lines: [{ text: "[1844, 9021, 481, 23707, 0]", mono: true, hl: true }] },
      },
      edges: { "tok-vocab": "done", "tok-model": "flow" },
      inspector: {
        kind: "code",
        title: "Model input",
        code: "input_ids = [1844, 9021, 481, 23707, 0]\n# 5 tokens for 19 characters",
      },
    },
    {
      title: "Why tokens matter to you",
      tag: "insight",
      body: [
        "Tokens are how AI usage is measured. When you use a model through an [[API]], you pay per token. Every model also has a [[context window]]: a limit on how many tokens it can handle at once.",
        "Rough guide for English: 1 token ≈ 4 characters, or about ¾ of a word. Languages like Hindi or Telugu often need more tokens for the same sentence, so they can cost more.",
      ],
      nodes: { model: { tone: "done", badge: "5 tokens" } },
      edges: { "tok-model": "done" },
      inspector: {
        kind: "table",
        title: "Rules of thumb (English)",
        columns: ["you have", "≈ tokens"],
        rows: [
          ["1 word", "1.3"],
          ["100 words", "~130"],
          ["1 page (500 words)", "~650"],
        ],
        note: "Rough estimates. Use your provider's tokenizer or token-counting API for real numbers.",
      },
    },
    {
      title: "Why models fumble spelling",
      tag: "insight",
      body: [
        "Ask a model how many e's are in a word, and it can get it wrong. Now you know why: it received `believ` as one block, not as six separate letters.",
        "Many strange AI mistakes make sense once you picture the tokens instead of the text.",
      ],
      nodes: {
        you: { tone: "warn", lines: [{ text: "How many e's in \"Unbelievable\"?", hl: true }] },
        tok: { tone: "active", chips: pieces.slice(0, 3).map((p) => ({ text: p.text, hl: true })) },
      },
      inspector: {
        kind: "chips",
        title: "What the model gets",
        chips: pieces.slice(0, 3).map((p) => ({ ...p, hl: true })),
        note: "Letters are hidden inside tokens. The model has to have learned what's inside each one.",
      },
    },
  ],
};
