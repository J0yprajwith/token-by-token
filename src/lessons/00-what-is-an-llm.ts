import type { Lesson } from "./types";

const reply = [
  { text: "How" },
  { text: " about" },
  { text: " Biscuit" },
  { text: "?" },
];

export const whatIsAnLlm: Lesson = {
  slug: "what-is-an-llm",
  number: 0,
  title: "What is an LLM?",
  question: "What's actually inside ChatGPT, Claude or Gemini?",
  summary: "The big picture: a model that learned to write by reading, wrapped in an app that talks to it.",
  minutes: 3,
  level: "beginner",
  nodes: [
    { id: "you", kind: "user", title: "You", subtitle: "type a message", x: 0, y: 40, w: 220 },
    { id: "app", kind: "app", title: "Chat app", subtitle: "ChatGPT, Claude, Gemini…", x: 330, y: 40, w: 240 },
    { id: "llm", kind: "model", title: "LLM", subtitle: "writes the replies", x: 680, y: 40, w: 240 },
    { id: "data", kind: "data", title: "Training text", subtitle: "books, websites, code", x: 680, y: 330, w: 240 },
  ],
  edges: [
    { id: "you-app", from: "you", to: "app", label: "message" },
    { id: "app-you", from: "app", to: "you", label: "reply" },
    { id: "app-llm", from: "app", to: "llm", label: "prompt" },
    { id: "llm-app", from: "llm", to: "app", label: "reply" },
    { id: "data-llm", from: "data", to: "llm", label: "training (done once)" },
  ],
  steps: [
    {
      title: "You've already used one",
      tag: "concept",
      body: [
        "ChatGPT, Claude and Gemini are **chat apps**. Inside each one is an [[LLM]], short for Large Language Model. It's the part that actually writes the replies.",
        "These lessons open it up and show what happens inside, one step at a time. You don't need any maths or coding to follow along.",
      ],
      nodes: {
        you: { tone: "active", lines: [{ text: "Suggest a name for my cat", hl: true }] },
        app: { tone: "idle" },
        llm: { tone: "dim" },
        data: { tone: "dim" },
      },
      inspector: { kind: "empty", title: "What's happening", note: "Click Next to see what's inside." },
    },
    {
      title: "It learned by reading",
      tag: "concept",
      body: [
        "Before anyone chats with it, the model goes through [[training]]. It reads a huge amount of text (books, websites, code) and plays one game over and over: **guess the next word**.",
        "After billions of guesses, it becomes very good at writing text that sounds right. Training happens once and costs a lot. After that, the model doesn't change.",
      ],
      analogy: "A student who has read millions of books but has never left the library.",
      nodes: {
        you: { tone: "dim" },
        app: { tone: "dim" },
        data: { tone: "active", badge: "huge" },
        llm: { tone: "active", badge: "learning" },
      },
      edges: { "data-llm": "flow" },
      inspector: {
        kind: "code",
        title: "The training game",
        code: "The cat sat on the ___\n→ guess: mat     ✓\n\nTwo plus two equals ___\n→ guess: four    ✓\n\n…repeated billions of times",
      },
    },
    {
      title: "You send a message",
      tag: "action",
      body: [
        "When you press send, the chat app doesn't just pass your words along. It builds a [[prompt]]: your message, the earlier messages in this chat, and some hidden instructions.",
        "The model only knows what's in that prompt. That's how it \"remembers\" your conversation: the app sends the whole history again every time.",
      ],
      nodes: {
        data: { tone: "done", badge: null },
        llm: { tone: "active", badge: "reading" },
        you: { tone: "done" },
        app: { tone: "active", lines: [{ text: "+ instructions" }, { text: "+ chat history" }, { text: "+ your message", hl: true }] },
      },
      edges: { "data-llm": "done", "you-app": "flow", "app-llm": "flow" },
      inspector: {
        kind: "code",
        title: "The prompt (simplified)",
        code: "[instructions]  You are a helpful assistant.\n[earlier chat]  (none yet)\n[you]           Suggest a name for my cat",
      },
    },
    {
      title: "It writes the reply piece by piece",
      tag: "action",
      body: [
        "The model writes its reply one small piece at a time. Each piece is chosen because it's likely to come next. That's why replies appear gradually on your screen.",
        "These pieces are called [[tokens|token]]. Lesson 1 shows exactly what they are.",
      ],
      analogy: "Your phone's next-word suggestions, tapped over and over, by something that has read most of the internet.",
      nodes: {
        app: { tone: "done", lines: null },
        llm: { tone: "active", badge: "writing", chips: reply.map((c) => ({ ...c, hl: true })) },
        you: { tone: "active", lines: [{ text: "Suggest a name for my cat" }, { text: "How about Biscuit?", hl: true }] },
      },
      edges: { "you-app": "done", "app-llm": "done", "llm-app": "flow", "app-you": "flow" },
      inspector: {
        kind: "chips",
        title: "The reply, piece by piece",
        chips: reply.map((c, i) => ({ ...c, sub: `#${i + 1}` })),
        note: "Each piece is a separate guess.",
      },
    },
    {
      title: "Three things to always remember",
      tag: "insight",
      body: [
        "An LLM writes what **sounds likely**, not what it has checked, so it can be confidently wrong. It only knows what's in the prompt plus what it learned in training.",
        "Its knowledge also has an end date, called its [[knowledge cutoff]]. It knows nothing newer unless the app gives it that information.",
      ],
      nodes: {
        llm: { tone: "warn", badge: "remember", chips: null },
        you: { tone: "done" },
        data: { tone: "idle" },
      },
      edges: { "llm-app": "done", "app-you": "done" },
      inspector: {
        kind: "table",
        title: "Remember",
        columns: ["rule", "so…"],
        rows: [
          ["It can be confidently wrong", "check important facts"],
          ["It only knows the prompt", "give it what it needs"],
          ["Its knowledge has a date", "provide fresh info"],
        ],
      },
    },
    {
      title: "The app around it is what you build",
      tag: "insight",
      body: [
        "The model is the engine. Everything around it is the **app**: what goes into the prompt, which documents the model can read, which tools it can use. That's the part developers build.",
        "The next lessons zoom in on each piece, starting with how a model reads text.",
      ],
      nodes: {
        llm: { tone: "done", badge: "engine" },
        app: { tone: "active", badge: "you build this", lines: [{ text: "prompts · documents · tools", hl: true }] },
        you: { tone: "idle" },
        data: { tone: "dim" },
      },
      inspector: {
        kind: "table",
        title: "Where you're going",
        columns: ["#", "lesson", "you'll learn"],
        rows: [
          ["1", "Tokens", "how text becomes numbers"],
          ["2", "Next-token prediction", "how replies get written"],
          ["3", "Embeddings", "how meaning becomes numbers"],
          ["4", "RAG", "answering from your documents"],
          ["5", "Tool calling", "letting the model take actions"],
        ],
      },
    },
  ],
};
