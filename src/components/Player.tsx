"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Canvas from "./Canvas";
import Inspector from "./Inspector";
import RichText from "./RichText";
import { resolveSteps, type Lesson } from "@/lessons/types";

const AUTOPLAY_MS = 6000;

export default function Player({
  lesson,
  prev,
  next,
}: {
  lesson: Lesson;
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
}) {
  const steps = useMemo(() => resolveSteps(lesson), [lesson]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = steps[i];
  const last = i === steps.length - 1;

  const go = (n: number) => setI(Math.max(0, Math.min(steps.length - 1, n)));

  const isPlaying = playing && !last;

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => {
      setI(i + 1);
      if (i + 1 >= steps.length - 1) setPlaying(false);
    }, AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [isPlaying, i, steps.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") setI((v) => Math.min(steps.length - 1, v + 1));
      else if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "Home") setI(0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length]);

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-[calc(100dvh-57px)]">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Canvas */}
        <div className="relative h-[52vh] shrink-0 border-b border-[var(--line)] lg:h-auto lg:flex-1 lg:border-b-0 lg:border-r">
          <div className="absolute left-3 top-3 z-10 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-1.5 text-xs shadow-sm">
            <span className="font-mono text-[var(--muted)]">{String(lesson.number).padStart(2, "0")}</span>
            <span className="mx-2 text-[var(--line)]">/</span>
            <span className="font-medium">{lesson.title}</span>
            <span className={`level-${lesson.level} ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold`}>
              {lesson.level === "beginner" ? "Beginner" : "Intermediate"}
            </span>
          </div>
          <Canvas nodes={lesson.nodes} edges={lesson.edges} step={step} />
        </div>

        {/* Side panel */}
        <aside className="flex w-full flex-col gap-3 overflow-y-auto bg-[var(--bg)] p-3 lg:w-[400px] xl:w-[440px]">
          <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4" aria-live="polite">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold text-[var(--muted)]">
                STEP {i + 1} / {steps.length}
              </span>
              <span className={`tag tag-${step.tag} rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider`}>
                {step.tag}
              </span>
            </div>
            <h2 className="text-lg font-semibold leading-snug">{step.title}</h2>
            <div className="mt-2 space-y-2.5 text-[14px] leading-relaxed text-[var(--fg-soft)]">
              {step.body.map((p, k) => (
                <p key={k}>
                  <RichText text={p} />
                </p>
              ))}
            </div>
            {step.analogy && (
              <div className="analogy mt-3 rounded-lg px-3 py-2.5 text-[13.5px] leading-relaxed">
                <span className="mr-1 font-semibold">Think of it like…</span>
                <RichText text={step.analogy} />
              </div>
            )}

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(i - 1)}
                disabled={i === 0}
                className="btn-ghost rounded-lg px-3 py-2 text-sm disabled:opacity-40"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => setPlaying(!isPlaying)}
                aria-label={isPlaying ? "Pause autoplay" : "Autoplay steps"}
                title="Autoplay (space)"
                className="btn-ghost rounded-lg px-3 py-2 text-sm"
              >
                {isPlaying ? "❚❚" : "▶"}
              </button>
              {!last ? (
                <button
                  type="button"
                  onClick={() => go(i + 1)}
                  className="btn-primary ml-auto flex-1 truncate rounded-lg px-3 py-2 text-sm font-semibold"
                >
                  Next: {steps[i + 1].title} →
                </button>
              ) : next ? (
                <Link
                  href={`/learn/${next.slug}`}
                  className="btn-primary ml-auto flex-1 truncate rounded-lg px-3 py-2 text-center text-sm font-semibold"
                >
                  Next lesson: {next.title} →
                </Link>
              ) : (
                <Link href="/" className="btn-primary ml-auto flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold">
                  All lessons ✓
                </Link>
              )}
            </div>
            {isPlaying && (
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-[var(--soft)]">
                <div key={i} className="autoplay-bar h-full bg-[var(--accent)]" style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />
              </div>
            )}
          </section>

          <Inspector data={step.inspector} />

          <nav className="mt-auto flex justify-between gap-2 pt-1 text-xs text-[var(--muted)]">
            {prev ? (
              <Link href={`/learn/${prev.slug}`} className="hover:text-[var(--fg)]">← {prev.title}</Link>
            ) : (
              <span />
            )}
            <span className="hidden sm:inline">← → to step · space to autoplay</span>
          </nav>
        </aside>
      </div>

      {/* Step rail */}
      <ol className="flex shrink-0 gap-1 overflow-x-auto border-t border-[var(--line)] bg-[var(--panel)] px-2 py-2">
        {steps.map((s, k) => (
          <li key={k} className="shrink-0">
            <button
              type="button"
              onClick={() => go(k)}
              aria-current={k === i ? "step" : undefined}
              className={`rail-item flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                k === i ? "rail-active" : k < i ? "rail-done" : ""
              }`}
            >
              <span className="rail-num grid h-5 w-5 place-items-center rounded-full font-mono text-[10px]">{k + 1}</span>
              <span className="max-w-[180px] truncate">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
