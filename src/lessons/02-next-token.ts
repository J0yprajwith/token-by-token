import type { Lesson } from "./types";

export const nextToken: Lesson = {
  slug: "next-token",
  number: 2,
  title: "Next-token prediction",
  question: "How does a model write a whole answer?",
  summary: "One token at a time: score every option, pick one, append it, repeat.",
  minutes: 4,
  level: "beginner",
  nodes: [
    { id: "ctx", kind: "data", title: "Context", subtitle: "everything so far", x: 0, y: 60, w: 260 },
    { id: "model", kind: "model", title: "Language model", subtitle: "runs once per token", x: 360, y: 60, w: 220 },
    { id: "probs", kind: "data", title: "Probabilities", subtitle: "a chance for every token", x: 680, y: 0, w: 230 },
    { id: "sampler", kind: "process", title: "Sampler", subtitle: "picks the next token", x: 680, y: 250, w: 230 },
  ],
  edges: [
    { id: "ctx-model", from: "ctx", to: "model", label: "tokens in" },
    { id: "model-probs", from: "model", to: "probs", label: "scores" },
    { id: "probs-sampler", from: "probs", to: "sampler" },
    { id: "sampler-ctx", from: "sampler", to: "ctx", label: "append" },
  ],
  steps: [
    {
      title: "Everything starts from the context",
      tag: "concept",
      body: [
        "The [[context]] is everything the model can see: your [[prompt]] plus anything it has already written, all as tokens.",
        "The model does just one thing, over and over: it guesses **which token comes next**.",
      ],
      analogy: "Your phone keyboard suggesting the next word, only far, far better.",
      nodes: {
        ctx: { tone: "active", lines: [{ text: "The capital of France is", hl: true }] },
        model: { tone: "dim" },
        probs: { tone: "dim" },
        sampler: { tone: "dim" },
      },
      inspector: { kind: "empty", title: "Next-token odds", note: "The model hasn't run yet." },
    },
    {
      title: "The model scores every token",
      tag: "action",
      body: [
        "The model runs once (this is called a [[forward pass]]) and gives a score to **every token in its vocabulary**, often 100,000 or more.",
        "A math step called [[softmax]] turns those scores into [[probabilities|probability]]: chances that add up to 100%.",
      ],
      nodes: {
        ctx: { tone: "done" },
        model: { tone: "active", badge: "running" },
        probs: { tone: "active", lines: [{ text: "\" Paris\"  92%", mono: true, hl: true }, { text: "\" a\"       3%", mono: true }, { text: "…100k more", muted: true }] },
      },
      edges: { "ctx-model": "flow", "model-probs": "flow" },
      inspector: {
        kind: "bars",
        title: "Next-token odds",
        bars: [
          { label: "\" Paris\"", value: 0.92, hl: true },
          { label: "\" a\"", value: 0.03 },
          { label: "\" the\"", value: 0.02 },
          { label: "\" located\"", value: 0.01 },
          { label: "\" not\"", value: 0.005 },
        ],
        note: "Example numbers. Real ones depend on the model.",
      },
    },
    {
      title: "One token is picked",
      tag: "action",
      body: [
        "Now one token has to be chosen. A small piece of code called the **sampler** picks one at random, but weighted by those chances. This is called [[sampling]].",
        "With a 92% chance, `\" Paris\"` will almost always win.",
      ],
      analogy: "A spin-the-wheel game where Paris covers 92% of the wheel.",
      nodes: {
        model: { tone: "done", badge: null },
        probs: { tone: "done" },
        sampler: { tone: "active", badge: "temp 0.7", lines: [{ text: "picked → \" Paris\"", mono: true, hl: true }] },
      },
      edges: { "ctx-model": "done", "model-probs": "done", "probs-sampler": "flow" },
    },
    {
      title: "Add it, then repeat",
      tag: "action",
      body: [
        "The chosen token is added to the end of the context, and the **whole process runs again** with the slightly longer text.",
        "That's why chatbot answers appear word by word: every token is a separate run. It's also why long answers cost more.",
      ],
      nodes: {
        ctx: { tone: "active", lines: [{ text: "The capital of France is" }, { text: "+ \" Paris\"", hl: true, mono: true }] },
        sampler: { tone: "done" },
        probs: { lines: [{ text: "\".\"   64%", mono: true, hl: true }, { text: "\",\"   21%", mono: true }, { text: "…", muted: true }] },
      },
      edges: { "probs-sampler": "done", "sampler-ctx": "flow" },
      inspector: {
        kind: "bars",
        title: "Next-token odds (pass 2)",
        bars: [
          { label: "\".\"", value: 0.64, hl: true },
          { label: "\",\"", value: 0.21 },
          { label: "\" and\"", value: 0.06 },
          { label: "\"\\n\"", value: 0.04 },
        ],
      },
    },
    {
      title: "Temperature: safe or creative?",
      tag: "concept",
      body: [
        "[[Temperature]] is a setting that controls how random the choice is. Low (near 0) almost always picks the top token: safe, but repetitive. High gives other tokens a bigger chance: more creative, but more mistakes.",
        "Use low for facts, data extraction and code. Use higher for brainstorming. A related setting, [[top_p|top-p]], removes very unlikely tokens before picking.",
      ],
      nodes: {
        ctx: { tone: "idle", lines: [{ text: "The capital of France is", hl: true }] },
        sampler: { tone: "warn", badge: "temp 1.5", lines: [{ text: "flatter odds → surprises", hl: true }] },
        probs: { tone: "active", lines: [{ text: "\" Paris\"  55%", mono: true, hl: true }, { text: "\" a\"      12%", mono: true }, { text: "…", muted: true }] },
      },
      edges: { "sampler-ctx": "idle", "ctx-model": "idle", "model-probs": "idle", "probs-sampler": "idle" },
      inspector: {
        kind: "bars",
        title: "Same context, high temperature",
        bars: [
          { label: "\" Paris\"", value: 0.55, hl: true },
          { label: "\" a\"", value: 0.12 },
          { label: "\" the\"", value: 0.1 },
          { label: "\" located\"", value: 0.08 },
          { label: "\" not\"", value: 0.05 },
        ],
        note: "Same model, same input. Only the sampling changed.",
      },
    },
    {
      title: "When does it stop?",
      tag: "action",
      body: [
        "The loop stops when the model picks a special [[end-of-sequence token|eos]] (its way of saying \"I'm done\"), or when it reaches the [[max_tokens|max-tokens]] limit you set.",
      ],
      nodes: {
        ctx: { tone: "done", lines: [{ text: "The capital of France is Paris." }], chips: [{ text: "<eos>", hl: true }] },
        sampler: { tone: "done", badge: "stop", lines: [{ text: "picked → <eos>", mono: true }] },
        probs: { tone: "done", lines: [{ text: "<eos>  88%", mono: true, hl: true }] },
        model: { tone: "done" },
      },
      edges: { "sampler-ctx": "done" },
      inspector: {
        kind: "code",
        title: "The whole loop",
        code: "tokens = tokenize(prompt)\nfor _ in range(max_tokens):\n    probs = model(tokens)            # one forward pass\n    nxt = sample(probs, temperature)  # spin the wheel\n    if nxt == EOS:                    # \"I'm done\"\n        break\n    tokens.append(nxt)",
      },
    },
    {
      title: "It guesses, it doesn't look up",
      tag: "insight",
      body: [
        "The model never looked anything up. It said `\" Paris\"` only because that was the most likely next token based on its [[training]].",
        "When the most likely answer is **wrong**, the model still says it confidently. This is called a [[hallucination]]. The fix is to put the right facts into the context yourself, which is exactly what [[RAG]] does (lesson 4).",
      ],
      nodes: { model: { tone: "warn", badge: "no database" } },
    },
  ],
};
