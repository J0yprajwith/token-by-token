"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EdgeDef, EdgeState, NodeDef, ResolvedStep } from "@/lessons/types";

const DEFAULT_W = 200;
const PAD = 48;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2.2;

type View = { x: number; y: number; k: number };
type Size = { w: number; h: number };

const KIND_LABEL: Record<NodeDef["kind"], string> = {
  user: "user",
  app: "your app",
  model: "model",
  store: "storage",
  tool: "tool",
  data: "data",
  process: "process",
};

export default function Canvas({
  nodes,
  edges,
  step,
}: {
  nodes: NodeDef[];
  edges: EdgeDef[];
  step: ResolvedStep;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [sizes, setSizes] = useState<Record<string, Size>>({});
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [ready, setReady] = useState(false);
  const userMoved = useRef(false);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);

  // Measure nodes whenever their size changes (content grows/shrinks between steps).
  useEffect(() => {
    const measure = () => {
      setSizes((prev) => {
        let changed = false;
        const next: Record<string, Size> = {};
        for (const n of nodes) {
          const el = nodeRefs.current[n.id];
          if (!el) continue;
          next[n.id] = { w: el.offsetWidth, h: el.offsetHeight };
          const p = prev[n.id];
          if (!p || p.w !== next[n.id].w || p.h !== next[n.id].h) changed = true;
        }
        return changed ? next : prev;
      });
    };
    const ro = new ResizeObserver(measure);
    for (const n of nodes) {
      const el = nodeRefs.current[n.id];
      if (el) ro.observe(el);
    }
    return () => ro.disconnect();
  }, [nodes]);

  const fit = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap || nodes.length === 0) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const n of nodes) {
      const s = sizes[n.id] ?? { w: n.w ?? DEFAULT_W, h: 120 };
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + s.w);
      maxY = Math.max(maxY, n.y + s.h);
    }
    const cw = wrap.clientWidth;
    const ch = wrap.clientHeight;
    const k = Math.min(cw / (maxX - minX + PAD * 2), ch / (maxY - minY + PAD * 2), 1.15);
    setView({
      k,
      x: (cw - (maxX - minX) * k) / 2 - minX * k,
      y: (ch - (maxY - minY) * k) / 2 - minY * k,
    });
    setReady(true);
  }, [nodes, sizes]);

  // Auto-fit until the user pans or zooms themselves.
  useEffect(() => {
    if (!userMoved.current) fit();
  }, [fit]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => {
      if (!userMoved.current) fit();
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [fit]);

  // Wheel zoom around the cursor (needs a non-passive listener).
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      userMoved.current = true;
      const rect = wrap.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      setView((v) => {
        const k = clamp(v.k * Math.exp(-e.deltaY * 0.0015), MIN_ZOOM, MAX_ZOOM);
        return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
      });
    };
    wrap.addEventListener("wheel", onWheel, { passive: false });
    return () => wrap.removeEventListener("wheel", onWheel);
  }, []);

  const zoomBy = (f: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    userMoved.current = true;
    const px = wrap.clientWidth / 2;
    const py = wrap.clientHeight / 2;
    setView((v) => {
      const k = clamp(v.k * f, MIN_ZOOM, MAX_ZOOM);
      return { k, x: px - ((px - v.x) * k) / v.k, y: py - ((py - v.y) * k) / v.k };
    });
  };

  const refit = () => {
    userMoved.current = false;
    fit();
  };

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div
      ref={wrapRef}
      className="canvas-grid relative h-full w-full touch-none select-none overflow-hidden cursor-grab active:cursor-grabbing"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        userMoved.current = true;
        setView((v) => ({ ...v, x: d.vx + e.clientX - d.x, y: d.vy + e.clientY - d.y }));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onDoubleClick={refit}
      aria-label="Lesson diagram. Drag to pan, scroll to zoom, double-click to fit."
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
          opacity: ready ? 1 : 0,
          transition: "opacity 200ms",
        }}
      >
        <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={1} height={1}>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-[var(--edge)]" />
            </marker>
            <marker id="arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-[var(--accent)]" />
            </marker>
          </defs>
          {edges.map((e) => {
            const a = byId[e.from];
            const b = byId[e.to];
            if (!a || !b) return null;
            return (
              <EdgePath
                key={e.id}
                edge={e}
                state={step.edges[e.id]}
                a={rectOf(a, sizes[a.id])}
                b={rectOf(b, sizes[b.id])}
                offset={edges.some((o) => o.from === e.to && o.to === e.from) ? (e.from < e.to ? 16 : -16) : 0}
              />
            );
          })}
        </svg>

        {nodes.map((n) => {
          const st = step.nodes[n.id];
          return (
            <div
              key={n.id}
              ref={(el) => {
                nodeRefs.current[n.id] = el;
              }}
              className={`node node-${st.tone} absolute rounded-xl border px-3 py-2.5`}
              style={{ left: n.x, top: n.y, width: n.w ?? DEFAULT_W }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--muted)]">
                    {KIND_LABEL[n.kind]}
                  </div>
                  <div className="truncate text-sm font-semibold">{n.title}</div>
                  {n.subtitle && <div className="text-xs text-[var(--muted)]">{n.subtitle}</div>}
                </div>
                {st.badge && (
                  <span className="badge shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold">{st.badge}</span>
                )}
              </div>

              {st.lines && st.lines.length > 0 && (
                <div className="mt-2 space-y-1">
                  {st.lines.map((l, i) => (
                    <div
                      key={i}
                      className={`rounded-md px-2 py-1 text-xs leading-snug ${l.mono ? "font-mono" : ""} ${
                        l.hl ? "line-hl" : l.muted ? "text-[var(--muted)]" : "bg-[var(--soft)]"
                      }`}
                    >
                      {l.text}
                    </div>
                  ))}
                </div>
              )}

              {st.chips && st.chips.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {st.chips.map((c, i) => (
                    <span
                      key={i}
                      className={`chip inline-flex flex-col items-center rounded-md px-1.5 py-0.5 font-mono text-[11px] ${c.hl ? "chip-hl" : ""}`}
                    >
                      <span className="whitespace-pre">{c.text}</span>
                      {c.sub && <span className="text-[9px] opacity-70">{c.sub}</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="absolute bottom-3 right-3 flex gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] p-1 shadow-sm">
        <CanvasButton label="Zoom out" onClick={() => zoomBy(1 / 1.2)}>−</CanvasButton>
        <CanvasButton label="Zoom in" onClick={() => zoomBy(1.2)}>+</CanvasButton>
        <CanvasButton label="Fit to screen" onClick={refit}>⤢</CanvasButton>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 hidden text-[11px] text-[var(--muted)] sm:block">
        drag to pan · scroll to zoom · double-click to fit
      </div>
    </div>
  );
}

function CanvasButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-md text-sm text-[var(--fg)] hover:bg-[var(--soft)]"
    >
      {children}
    </button>
  );
}

type Rect = { x: number; y: number; w: number; h: number };

function rectOf(n: NodeDef, s?: Size): Rect {
  return { x: n.x, y: n.y, w: s?.w ?? n.w ?? DEFAULT_W, h: s?.h ?? 80 };
}

/** Pick the facing sides of two boxes and draw a smooth curve between them. */
function edgeGeometry(a: Rect, b: Rect, offset = 0) {
  const acx = a.x + a.w / 2, acy = a.y + a.h / 2;
  const bcx = b.x + b.w / 2, bcy = b.y + b.h / 2;
  const dx = bcx - acx, dy = bcy - acy;
  const horizontal = Math.abs(dx) / (a.w + b.w) >= Math.abs(dy) / (a.h + b.h);
  let sx: number, sy: number, tx: number, ty: number, c1x: number, c1y: number, c2x: number, c2y: number;
  if (horizontal) {
    sx = dx > 0 ? a.x + a.w : a.x; sy = acy;
    tx = dx > 0 ? b.x : b.x + b.w; ty = bcy;
    const off = Math.max(40, Math.abs(tx - sx) / 2);
    c1x = sx + Math.sign(dx) * off; c1y = sy;
    c2x = tx - Math.sign(dx) * off; c2y = ty;
    sy += offset; ty += offset; c1y += offset; c2y += offset;
  } else {
    sx = acx; sy = dy > 0 ? a.y + a.h : a.y;
    tx = bcx; ty = dy > 0 ? b.y : b.y + b.h;
    const off = Math.max(30, Math.abs(ty - sy) / 2);
    c1x = sx; c1y = sy + Math.sign(dy) * off;
    c2x = tx; c2y = ty - Math.sign(dy) * off;
    sx += offset; tx += offset; c1x += offset; c2x += offset;
  }
  const d = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tx} ${ty}`;
  // Label sits mid-curve; on two-way pairs it moves toward the source so labels don't collide.
  const t = offset ? 0.3 : 0.5;
  const u = 1 - t;
  const mx = u ** 3 * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t ** 3 * tx;
  const my = u ** 3 * sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t ** 3 * ty;
  return { d, mx, my };
}

function EdgePath({ edge, state, a, b, offset }: { edge: EdgeDef; state: EdgeState; a: Rect; b: Rect; offset: number }) {
  if (state === "hidden") return null;
  const { d, mx, my } = edgeGeometry(a, b, offset);
  const on = state === "flow" || state === "done";
  return (
    <g className={`edge edge-${state}`}>
      <path d={d} fill="none" markerEnd={on ? "url(#arrow-on)" : "url(#arrow)"} className="edge-path" />
      {state === "flow" && (
        <circle r={5} className="fill-[var(--accent)]">
          <animateMotion dur="1.4s" repeatCount="indefinite" path={d} />
        </circle>
      )}
      {edge.label && (
        <foreignObject x={mx - 70} y={my - 11} width={140} height={22} className="overflow-visible">
          <div className="flex justify-center">
            <span className="edge-label rounded-full border px-2 py-px text-[10px] font-medium whitespace-nowrap">
              {edge.label}
            </span>
          </div>
        </foreignObject>
      )}
    </g>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
