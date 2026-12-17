# Token by Token

**How LLM apps actually work, one step at a time.**

Free, animated, step-by-step lessons that open up the black box of LLM applications. **Beginner-friendly:** no maths or AI background needed. Every concept is a small scene: boxes for the user, your app, the model and the database, with data moving between them as you click **Next**. An inspector panel shows the real artifacts at each step: token IDs, vectors, prompts and JSON tool calls.

🔗 **Live demo:** https://YOUR-PROJECT.vercel.app  <!-- replace after deploying -->

| # | Lesson | Level | Question it answers |
|---|--------|-------|---------------------|
| 00 | What is an LLM? | Beginner | What's actually inside ChatGPT, Claude or Gemini? |
| 01 | Tokens | Beginner | What does a model actually read? |
| 02 | Next-token prediction | Beginner | How does a model write a whole answer? |
| 03 | Embeddings | Beginner | How can a computer tell two sentences mean the same thing? |
| 04 | RAG | Intermediate | How do you make a model answer from your documents? |
| 05 | Tool calling & agents | Intermediate | How does a text model check the weather or book a meeting? |

## Features

- **Built-in glossary:** every technical word is underlined. Hover or tap it for a plain-English definition
- **"Think of it like…" analogies** that link new ideas to everyday things
- **Scene player:** step forward and back, autoplay, keyboard shortcuts (`←` `→` `space`)
- **Pan & zoom canvas:** drag, scroll to zoom, double-click to fit
- **Inspector:** token chips, tables, probability bars, 2-D embedding maps, code
- **Light / dark mode**, responsive layout, respects `prefers-reduced-motion`
- **Lessons are data.** Adding one means writing one TypeScript file. No UI code needed.

## Tech stack

- [Next.js](https://nextjs.org) (App Router), React, TypeScript
- Tailwind CSS v4
- A small custom SVG canvas (no diagram library)
- Fully static: every lesson is pre-rendered at build time, with no backend and no API keys

## Run it locally

Requires **Node.js 20+**. Works the same in PowerShell, Git Bash or any terminal.

```bash
git clone https://github.com/J0yprajwith/token-by-token.git
cd token-by-token
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts:

```bash
npm run build       # production build
npm run lint        # ESLint
npm run typecheck   # TypeScript, no emit
```

## Project structure

```
src/
├─ app/
│  ├─ page.tsx               # home page / lesson list
│  ├─ layout.tsx             # header, fonts, theme
│  └─ learn/[slug]/page.tsx  # one page per lesson (statically generated)
├─ components/
│  ├─ Player.tsx             # step navigation, autoplay, layout
│  ├─ Canvas.tsx             # pan/zoom canvas, nodes, animated edges
│  ├─ Inspector.tsx          # right-hand artifact panel
│  ├─ RichText.tsx           # `code`, **bold** and [[glossary]] links in lesson text
│  └─ Term.tsx               # glossary tooltip (hover, tap or keyboard)
├─ lessons/
│  ├─ types.ts               # lesson schema + step resolver
│  ├─ glossary.ts            # plain-English definitions
│  ├─ index.ts               # lesson order
│  └─ 00-what-is-an-llm.ts … # one file per lesson
└─ site.ts                   # site name, GitHub URL, author
```

## Write a new lesson

1. Copy `src/lessons/01-tokens.ts` to `src/lessons/06-your-topic.ts`.
2. Define **nodes** (boxes with `x`/`y` positions) and **edges** (arrows between node IDs).
3. Write **steps**. Each step only lists what changes. Everything else carries over from the previous step:

```ts
{
  title: "The model asks for a tool",
  tag: "action",                     // "concept" | "action" | "insight"
  body: ["Plain text with `code`, **bold** and [[glossary words|tool-call]]."],
  analogy: "Optional everyday comparison for the 'Think of it like…' box.",
  nodes: { llm: { tone: "active", badge: "tool call" } },  // idle | active | done | dim | warn
  edges: { "llm-app": "flow" },      // idle | flow | done | hidden
  inspector: { kind: "code", title: "Model reply", code: "{ ... }" },
}
```

4. Register it in `src/lessons/index.ts`.
5. Run `npm run dev` and step through it.

Use `null` to clear a `badge`, `lines` or `chips` set by an earlier step.

**Glossary links:** write `[[context window]]` to link a word to the glossary entry `context-window`, or `[[shown text|key]]` to link it to a different key. Add new terms to `src/lessons/glossary.ts`.

Unknown node IDs, edge IDs and glossary terms all **fail the build**, so typos can't ship.

See [CONTRIBUTING.md](CONTRIBUTING.md) for content guidelines.

## Deploy your own

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo and click **Deploy**. No settings or environment variables are needed.
3. Every push to `main` redeploys automatically.

## Roadmap

- [ ] Fine-tuning vs prompting vs RAG
- [ ] Evals: how to test an LLM app
- [ ] Context windows & prompt caching
- [ ] MCP (Model Context Protocol)
- [ ] Shareable deep links to a specific step (`?step=4`)
- [ ] Translations

## License

[MIT](LICENSE) © 2026 Kallepally Joy Prajwith

Numbers inside lessons (token IDs, probabilities, similarity scores) are illustrative unless stated otherwise.
