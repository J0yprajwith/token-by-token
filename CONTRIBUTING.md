# Contributing

Thanks for helping make LLMs less mysterious! Contributions of any size are welcome: typo fixes, clearer wording, bug fixes, or whole new lessons.

## Quick start

```bash
npm install
npm run dev
```

Before opening a pull request:

```bash
npm run lint
npm run typecheck
npm run build
```

## Lesson guidelines

- **One idea per step.** If a step needs three paragraphs, split it.
- **Two short paragraphs max** per step body.
- **End with an insight step** that tells a builder what to do differently because of what they just learned.
- **Be accurate.** If a number is made up for illustration, say so in the inspector `note`.
- **Write for beginners.** Assume the reader has used ChatGPT but knows nothing about how it works.
- **Link every technical word** to the glossary the first time it appears in a lesson (`[[word]]`), and add a definition if it's new. Definitions should be one or two sentences with no other jargon.
- **Use an `analogy`** for any step that introduces a new idea.
- Keep the diagram to **3–7 nodes** so it stays readable on a laptop screen.
- Check your lesson in **both light and dark mode** and on a **narrow (mobile) screen**.

## Proposing a new lesson

Open an issue with:

1. The question the lesson answers (e.g. "How does prompt caching save money?")
2. A rough list of step titles
3. The nodes you'd draw

## Code style

TypeScript strict mode, Tailwind for styling, CSS variables in `globals.css` for theme colors. Keep components small and avoid adding dependencies unless they clearly pay for themselves.
