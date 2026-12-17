import type { Inspector as InspectorData } from "@/lessons/types";

const GROUP_COLORS = ["var(--g1)", "var(--g2)", "var(--g3)", "var(--g4)"];

export default function Inspector({ data }: { data: InspectorData }) {
  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--panel)]">
      <header className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
        <h3 className="text-sm font-semibold">{data.title}</h3>
        <span className="rounded bg-[var(--soft)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted)]">
          {data.kind === "empty" ? "idle" : data.kind}
        </span>
      </header>
      <div className="p-4">
        <Body data={data} />
        {"note" in data && data.note && data.kind !== "empty" && (
          <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{data.note}</p>
        )}
      </div>
    </section>
  );
}

function Body({ data }: { data: InspectorData }) {
  switch (data.kind) {
    case "empty":
      return <p className="text-sm text-[var(--muted)]">{data.note}</p>;

    case "chips":
      return (
        <div className="flex flex-wrap gap-1.5">
          {data.chips.map((c, i) => (
            <span
              key={i}
              className={`chip inline-flex flex-col items-center rounded-md px-2 py-1 font-mono text-xs ${c.hl ? "chip-hl" : ""}`}
            >
              <span className="whitespace-pre">{c.text}</span>
              {c.sub && <span className="text-[10px] opacity-70">{c.sub}</span>}
            </span>
          ))}
        </div>
      );

    case "code":
      return (
        <pre className="max-h-72 overflow-auto rounded-lg bg-[var(--code-bg)] p-3 font-mono text-[11.5px] leading-relaxed text-[var(--code-fg)]">
          {data.code}
        </pre>
      );

    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr>
                {data.columns.map((c) => (
                  <th key={c} className="border-b border-[var(--line)] px-2 py-1.5 text-left font-medium uppercase tracking-wide text-[var(--muted)]">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r, i) => (
                <tr key={i} className={data.highlight?.includes(i) ? "row-hl" : ""}>
                  {r.map((cell, j) => (
                    <td key={j} className="border-b border-[var(--line)] px-2 py-1.5 font-mono align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "bars": {
      const max = data.max ?? 1;
      return (
        <ul className="space-y-2">
          {data.bars.map((b) => (
            <li key={b.label}>
              <div className="mb-1 flex justify-between gap-3 text-xs">
                <span className={`truncate font-mono ${b.hl ? "font-semibold text-[var(--accent)]" : ""}`}>{b.label}</span>
                <span className="font-mono text-[var(--muted)]">
                  {data.format === "number" ? b.value.toFixed(2) : `${Math.round(b.value * 100)}%`}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--soft)]">
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${b.hl ? "bg-[var(--accent)]" : "bg-[var(--bar)]"}`}
                  style={{ width: `${Math.max(1.5, (b.value / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      );
    }

    case "scatter": {
      const groups = [...new Set(data.points.map((p) => p.group).filter(Boolean))] as string[];
      const color = (g?: string) => (g ? GROUP_COLORS[groups.indexOf(g) % GROUP_COLORS.length] : "var(--muted)");
      return (
        <div>
          <svg viewBox="0 0 100 70" className="w-full rounded-lg bg-[var(--soft)]" role="img" aria-label={data.title}>
            {data.points.map((p) => (
              <g key={p.label} style={{ transform: `translate(${p.x}px, ${p.y}px)`, transition: "transform 500ms" }}>
                {p.query ? (
                  <rect x={-2.4} y={-2.4} width={4.8} height={4.8} transform="rotate(45)" fill="var(--accent)" />
                ) : (
                  <circle r={p.hl ? 2.4 : 1.8} fill={color(p.group)} stroke={p.hl ? "var(--fg)" : "none"} strokeWidth={0.5} />
                )}
                <text x={3.5} y={1.2} fontSize={3} fill="var(--fg)" opacity={p.hl || p.query ? 1 : 0.7}>
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
          {groups.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
              {groups.map((g) => (
                <span key={g} className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: color(g) }} />
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }
  }
}
