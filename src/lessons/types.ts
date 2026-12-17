import { glossaryKey, lookup } from "./glossary";

/**
 * Lesson schema.
 *
 * A lesson is a fixed set of nodes (boxes on the canvas) and edges (arrows),
 * plus an ordered list of steps. Each step only describes what CHANGES;
 * anything a step leaves out is carried over from the previous step.
 */

export type Tone = "idle" | "active" | "done" | "dim" | "warn";
export type EdgeState = "idle" | "flow" | "done" | "hidden";
export type NodeKind = "user" | "app" | "model" | "store" | "tool" | "data" | "process";

export interface NodeDef {
  id: string;
  kind: NodeKind;
  title: string;
  subtitle?: string;
  /** Top-left position on the canvas, in canvas pixels. */
  x: number;
  y: number;
  /** Width in canvas pixels (height grows with content). */
  w?: number;
}

export interface EdgeDef {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface Chip {
  text: string;
  /** Small caption under the chip, e.g. a token ID. */
  sub?: string;
  hl?: boolean;
}

export interface NodeState {
  tone?: Tone;
  /** Short status label shown in the node's corner. */
  badge?: string | null;
  /** Text lines. `null` clears lines set by an earlier step. */
  lines?: { text: string; mono?: boolean; hl?: boolean; muted?: boolean }[] | null;
  chips?: Chip[] | null;
}

export type Inspector =
  | { kind: "empty"; title: string; note: string }
  | { kind: "chips"; title: string; chips: Chip[]; note?: string }
  | { kind: "code"; title: string; code: string; note?: string }
  | {
      kind: "table";
      title: string;
      columns: string[];
      rows: (string | number)[][];
      highlight?: number[];
      note?: string;
    }
  | {
      kind: "bars";
      title: string;
      bars: { label: string; value: number; hl?: boolean }[];
      /** Value shown as 100% width. Defaults to 1. */
      max?: number;
      format?: "percent" | "number";
      note?: string;
    }
  | {
      kind: "scatter";
      title: string;
      points: { label: string; x: number; y: number; group?: string; hl?: boolean; query?: boolean }[];
      note?: string;
    };

export interface Step {
  title: string;
  tag: "concept" | "action" | "insight";
  /** Paragraphs. Supports `code`, **bold** and [[glossary terms]] (see glossary.ts). */
  body: string[];
  /** Optional everyday comparison, shown in a "Think of it like…" box. */
  analogy?: string;
  nodes?: Record<string, NodeState>;
  edges?: Record<string, EdgeState>;
  inspector?: Inspector;
}

export interface Lesson {
  slug: string;
  number: number;
  title: string;
  question: string;
  summary: string;
  minutes: number;
  level: "beginner" | "intermediate";
  nodes: NodeDef[];
  edges: EdgeDef[];
  steps: Step[];
}

/** A step after inheritance has been applied: every node and edge has a state. */
export interface ResolvedStep extends Omit<Step, "nodes" | "edges" | "inspector"> {
  nodes: Record<string, Required<Pick<NodeState, "tone">> & NodeState>;
  edges: Record<string, EdgeState>;
  inspector: Inspector;
}

export function resolveSteps(lesson: Lesson): ResolvedStep[] {
  let nodes: ResolvedStep["nodes"] = Object.fromEntries(
    lesson.nodes.map((n) => [n.id, { tone: "idle" as Tone }]),
  );
  let edges: Record<string, EdgeState> = Object.fromEntries(
    lesson.edges.map((e) => [e.id, "idle" as EdgeState]),
  );
  let inspector: Inspector = { kind: "empty", title: "Inspector", note: "Nothing to inspect yet." };

  return lesson.steps.map((step) => {
    // Fail fast (at build time) on [[glossary]] links with no definition.
    for (const text of [...step.body, step.analogy ?? ""]) {
      for (const m of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
        const [shown, key] = m[1].split("|");
        lookup(glossaryKey(key ?? shown));
      }
    }
    nodes = { ...nodes };
    for (const [id, patch] of Object.entries(step.nodes ?? {})) {
      if (!nodes[id]) throw new Error(`Lesson "${lesson.slug}": unknown node "${id}" in step "${step.title}"`);
      nodes[id] = { ...nodes[id], ...patch };
    }
    edges = { ...edges };
    for (const [id, state] of Object.entries(step.edges ?? {})) {
      if (!(id in edges)) throw new Error(`Lesson "${lesson.slug}": unknown edge "${id}" in step "${step.title}"`);
      edges[id] = state;
    }
    if (step.inspector) inspector = step.inspector;
    return { title: step.title, tag: step.tag, body: step.body, analogy: step.analogy, nodes, edges, inspector };
  });
}
