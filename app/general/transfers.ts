import type { Transfer } from "@/components/LiquidDemo";
import type { Course, GraphScene } from "./model";

const slot = (i: number) => `slot-${i}`;
const cell = (row: number, col: number) => `cell-${row}-${col}`;

function reorder(before: string[], after: string[], start = 0): Transfer[] {
  return after.flatMap((value, to) => {
    const from = before.indexOf(value, start);
    if (to < start || from < 0 || from === to || value === "·") return [];
    return [
      { from: slot(from), to: slot(to), previous: true, carry: true, bend: 12 },
    ];
  });
}

function graphTransfers(
  before: GraphScene,
  after: GraphScene,
  slug: string,
): Transfer[] {
  if (["13.1", "20.1", "20.5", "26.1", "34.3"].includes(slug)) return [];
  const links: Transfer[] = [];
  const key = (u: string, v: string) => JSON.stringify([u, v]);
  const oldEdges = new Map(before.edges.map((e) => [key(e.u, e.v), e]));
  const add = (u: string, v: string, bend = 0) => {
    links.push({
      from: "graph-" + u,
      to: "graph-" + v,
      bend,
      color: "var(--current-edge)",
    });
  };
  for (const edge of after.edges) {
    const old = oldEdges.get(key(edge.u, edge.v));
    const activated =
      edge.state === "current" &&
      (old?.state !== "current" || old.label !== edge.label);
    const selected =
      edge.state === "selected" && (!old || old.state === "idle");
    // New parent links are genuine structural operations in these trees.
    const attached =
      !old &&
      [
        "12.3",
        "12.3-successor",
        "13.2",
        "15.3",
        "18.2",
        "18.3",
        "19.3",
        "19.4",
      ].includes(slug);
    if (!activated && !selected && !attached) continue;
    // The first frontier parent discovers the vertex. Subsequent checks only read it.
    if (slug === "20.2" && links.some((link) => link.to === "graph-" + edge.v))
      continue;
    if (
      ["22.2", "22.3"].includes(slug) &&
      before.nodes.find((n) => n.id === edge.v)?.detail ===
        after.nodes.find((n) => n.id === edge.v)?.detail
    )
      continue;
    const reciprocal =
      after.directed &&
      after.edges.some((e) => e.u === edge.v && e.v === edge.u);
    if (attached && slug === "15.3") add(edge.v, edge.u);
    else add(edge.u, edge.v, reciprocal ? 12 : 0);
  }
  // Pointer-based tree searches often record the cursor alone. Follow it only
  // when the old and new nodes really share a branch in this tree.
  if (
    !links.length &&
    ["10.3", "12.1", "12.2", "12.3-successor", "17.1", "17.2", "17.3"].includes(
      slug,
    )
  ) {
    const a = before.nodes.find((n) => n.state === "current");
    const b = after.nodes.find((n) => n.state === "current");
    if (
      a &&
      b &&
      after.edges.some(
        (e) => (e.u === a.id && e.v === b.id) || (e.v === a.id && e.u === b.id),
      )
    )
      add(a.id, b.id);
  }
  if (slug.startsWith("6.")) {
    for (const node of after.nodes) {
      const old = before.nodes.find((n) => n.label === node.label);
      if (
        old &&
        old.id !== node.id &&
        before.edges.some(
          (e) =>
            (e.u === old.id && e.v === node.id) ||
            (e.v === old.id && e.u === node.id),
        )
      )
        links.push({
          from: "graph-" + old.id,
          to: "graph-" + node.id,
          previous: true,
          bend: 9,
          color: "var(--current-edge)",
        });
    }
  }
  return links;
}

// Frame values are often a printed result. Only diagrams with a known data
// dependency describe a transfer. New numbers, colors or focus alone never do.
export function chapterTransfers(course: Course, step: number): Transfer[] {
  if (!step) return [];
  const prev = course.frames[step - 1],
    next = course.frames[step];
  const before = prev.values,
    after = next.values;
  if (prev.graph && next.graph)
    return graphTransfers(prev.graph, next.graph, course.slug);
  switch (course.slug) {
    case "1.1":
    case "5.1":
      return before[1] !== after[1] && after[0] === after[1]
        ? [{ from: slot(0), to: slot(1), carry: true }]
        : [];
    case "2.1": {
      const moves = reorder(before, after);
      if (!before.includes("·") && after.includes("·"))
        moves.push({
          from: slot(before.length - 1),
          to: "held",
          previous: true,
          carry: true,
          bend: 8,
        });
      if (before.includes("·") && !after.includes("·"))
        moves.push({
          from: "held",
          to: slot(before.indexOf("·")),
          previous: true,
          carry: true,
          bend: 9,
        });
      return moves;
    }
    case "5.3":
    case "7.1":
    case "8.3":
      return reorder(before, after);
    case "27.2":
      return reorder(before, after, after.indexOf("→") + 1);
    case "14.1": {
      // Each candidate reads one of the shorter lengths in the previous row.
      const n = after.length - 1;
      return before.map((_, j) => ({
        from: `dp-${step - 1}-${j}`,
        to: `dp-${step}-${n}`,
        color: "var(--heat-3)",
      }));
    }
    case "14.4": {
      const [r, c] = after.map(Number);
      const from =
        after[2] === after[3]
          ? [cell(r - 1, c - 1)]
          : [cell(r - 1, c), cell(r, c - 1)];
      return from.map((id) => ({
        from: id,
        to: cell(r, c),
        color: "var(--heat-4)",
      }));
    }
    case "10.2":
      return before[2] === after[0]
        ? [{ from: slot(2), to: slot(0), previous: true, carry: true }]
        : [];
    default:
      return [];
  }
}
