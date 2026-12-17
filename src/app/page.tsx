import Link from "next/link";
import { lessons } from "@/lessons";
import { site } from "@/site";

export default function Home() {
  const totalSteps = lessons.reduce((n, l) => n + l.steps.length, 0);
  const totalMin = lessons.reduce((n, l) => n + l.minutes, 0);

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-20">
      <section className="pt-16 pb-12 sm:pt-24">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel)] px-3 py-1 text-xs text-[var(--muted)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--done)]" />
          Free · open source · no sign-up
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
          How LLM apps <span className="text-[var(--accent)]">actually</span> work, one step at a time.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--fg-soft)]">
          Animated lessons that open up the black box of ChatGPT-style apps. No maths or AI background needed:
          click through each step, watch the data move, and tap any <span className="term">underlined word</span> for
          a plain-English definition.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={`/learn/${lessons[0].slug}`} className="btn-primary rounded-xl px-5 py-3 text-sm font-semibold">
            Start from zero →
          </Link>
          <a href={site.githubUrl} target="_blank" rel="noreferrer" className="btn-ghost rounded-xl px-5 py-3 text-sm font-medium">
            Star on GitHub
          </a>
          <span className="text-sm text-[var(--muted)]">
            {lessons.length} lessons · {totalSteps} steps · ~{totalMin} min
          </span>
        </div>
      </section>

      <section id="lessons" className="scroll-mt-20">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">The path</h2>
        <ol className="grid gap-3 sm:grid-cols-2">
          {lessons.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/learn/${l.slug}`}
                className="group flex h-full gap-4 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              >
                <span className="font-mono text-2xl font-semibold text-[var(--accent)] opacity-70 group-hover:opacity-100">
                  {String(l.number).padStart(2, "0")}
                </span>
                <span className="flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold">{l.title}</span>
                    <span className={`level-${l.level} rounded-full px-2 py-0.5 text-[10px] font-semibold`}>
                      {l.level === "beginner" ? "Beginner" : "Intermediate"}
                    </span>
                    {l.number === 0 && (
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-fg)]">
                        start here
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-[var(--fg-soft)]">{l.question}</span>
                  <span className="mt-3 block text-xs text-[var(--muted)]">
                    {l.steps.length} steps · {l.minutes} min
                  </span>
                </span>
              </Link>
            </li>
          ))}
          <li>
            <a
              href={site.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="flex h-full flex-col justify-center rounded-2xl border border-dashed border-[var(--line)] p-5 text-sm text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]"
            >
              <span className="font-semibold text-[var(--fg)]">Next up: fine-tuning, evals, MCP…</span>
              <span className="mt-1">Lessons are plain TypeScript data files. Contributions welcome →</span>
            </a>
          </li>
        </ol>
      </section>

      <section className="mt-16 grid gap-6 sm:grid-cols-3">
        {[
          ["Watch, don't just read", "Every concept is a scene. Data moves between boxes as you step through."],
          ["Look inside", "The inspector shows the real artifacts: token IDs, vectors, prompts, JSON tool calls."],
          ["Beginner-friendly", "Starts from zero, explains every term in plain English, and uses everyday comparisons. Ends with what builders need to know."],
        ].map(([t, d]) => (
          <div key={t}>
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--fg-soft)]">{d}</p>
          </div>
        ))}
      </section>

      <footer className="mt-20 border-t border-[var(--line)] pt-6 text-xs text-[var(--muted)]">
        Built by {site.author} · MIT licensed · Numbers in lessons are illustrative unless stated.
      </footer>
    </main>
  );
}
