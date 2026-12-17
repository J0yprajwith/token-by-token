"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { GlossaryEntry } from "@/lessons/glossary";

const POP_W = 280;

/** A glossary word. Hover (mouse), tap (touch) or focus (keyboard) shows its definition. */
export default function Term({ children, entry }: { children: React.ReactNode; entry: GlossaryEntry }) {
  const [pos, setPos] = useState<{ left: number; top: number; above: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();

  const open = () => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const left = Math.min(Math.max(8, r.left + r.width / 2 - POP_W / 2), window.innerWidth - POP_W - 8);
    const above = r.bottom + 150 > window.innerHeight;
    setPos({ left, top: above ? r.top - 8 : r.bottom + 8, above });
  };
  const close = () => setPos(null);

  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onAway = (e: PointerEvent) => {
      if (!btn.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onAway);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onAway);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="term"
        aria-describedby={pos ? id : undefined}
        aria-expanded={!!pos}
        onClick={open}
        onPointerEnter={(e) => e.pointerType === "mouse" && open()}
        onPointerLeave={(e) => e.pointerType === "mouse" && close()}
        onFocus={open}
        onBlur={close}
      >
        {children}
      </button>
      {pos && (
        <span
          id={id}
          role="tooltip"
          className="term-pop"
          style={{
            left: pos.left,
            top: pos.top,
            width: POP_W,
            transform: pos.above ? "translateY(-100%)" : undefined,
          }}
        >
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">{entry.term}</span>
          <span className="mt-1 block">{entry.def}</span>
        </span>
      )}
    </>
  );
}
