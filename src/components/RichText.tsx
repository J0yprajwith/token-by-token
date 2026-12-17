import Term from "./Term";
import { glossaryKey, lookup } from "@/lessons/glossary";

/**
 * Renders lesson text. Supported syntax, nothing else on purpose:
 *   `inline code`   **bold**   [[glossary word]]   [[shown text|glossary-key]]
 */
export default function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`") && p.endsWith("`")) {
          return (
            <code key={i} className="rounded bg-[var(--soft)] px-1 py-px font-mono text-[0.88em] text-[var(--fg)]">
              {p.slice(1, -1)}
            </code>
          );
        }
        if (p.startsWith("**") && p.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-[var(--fg)]">
              {p.slice(2, -2)}
            </strong>
          );
        }
        if (p.startsWith("[[") && p.endsWith("]]")) {
          const [shown, key] = p.slice(2, -2).split("|");
          return (
            <Term key={i} entry={lookup(glossaryKey(key ?? shown))}>
              {shown}
            </Term>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}
