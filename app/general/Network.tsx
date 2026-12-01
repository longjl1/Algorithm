"use client";
import { useId } from "react";
import type { GraphScene } from "./model";

const inks: Record<string, string> = {
  idle: "var(--edge)",
  selected: "var(--selected-edge)",
  current: "var(--current-edge)",
};
function nodeFill(n: GraphScene["nodes"][number]) {
  return n.color === "black"
    ? "var(--black-node)"
    : n.color === "red"
      ? "var(--red-node)"
      : n.state === "current"
        ? "var(--current-edge)"
        : n.state === "selected"
          ? "var(--selected-edge)"
          : "var(--node)";
}

export default function Network({
  scene,
  i,
  title,
}: {
  scene: GraphScene;
  i: number;
  title: string;
}) {
  const id = useId();
  // A fixed coordinate system keeps node positions independent of the active frame.
  const nodes = scene.nodes.map((n) => ({
    ...n,
    px: 12 + n.x * 312,
    py: 8 + n.y * 192,
    r: Math.max(10, n.label.length * 3.5 + 3),
  }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const desc = scene.edges
    .map(
      (e) =>
        byId.get(e.u)!.label +
        (scene.directed ? " → " : " — ") +
        byId.get(e.v)!.label +
        (e.label ? " (" + e.label + ")" : "") +
        (e.state === "idle" ? "" : i ? " highlighted" : " 高亮"),
    )
    .join(", ");
  // Flow and matching frames can update an incident edge while its vertex keeps the same fill.
  const incidentEdges = new Map(nodes.map((n) => [n.id, [] as string[]]));
  for (const edge of scene.edges) {
    const stamp = JSON.stringify([edge.u, edge.v, edge.label, edge.state]);
    incidentEdges.get(edge.u)!.push(stamp);
    incidentEdges.get(edge.v)!.push(stamp);
  }
  const reserved = nodes.flatMap((n) => [
    { x: n.px, y: n.py, w: n.r + 3, h: 14 },
    ...(n.detail
      ? [{ x: n.px, y: n.py + 20, w: n.detail.length * 4 + 3, h: 7 }]
      : []),
  ]);
  const geometry = scene.edges.map((e) => {
    const a = byId.get(e.u)!,
      b = byId.get(e.v)!;
    const dx = b.px - a.px,
      dy = b.py - a.py,
      len = Math.hypot(dx, dy),
      nx = -dy / len,
      ny = dx / len;
    const reciprocal =
      scene.directed && scene.edges.some((o) => o.u === e.v && o.v === e.u);
    const bend = reciprocal ? 24 : 0;
    const cx = (a.px + b.px) / 2 + nx * bend,
      cy = (a.py + b.py) / 2 + ny * bend;
    function endpoint(x: number, y: number, r: number) {
      const scale = r / Math.hypot(cx - x, cy - y);
      return [x + (cx - x) * scale, y + (cy - y) * scale];
    }
    const [x, y] = endpoint(a.px, a.py, a.r + 2);
    const [X, Y] = endpoint(b.px, b.py, b.r + (scene.directed ? 5 : 2));
    // Move a cost along its own curve until its label clears earlier labels and nodes.
    const candidates = [0.25, 0.48, 0.72, 0.37, 0.61, 0.84, 0.16].map((t) => {
      const u = 1 - t;
      return {
        x: u * u * x + 2 * t * u * cx + t * t * X + nx * (reciprocal ? 5 : 0),
        y: u * u * y + 2 * t * u * cy + t * t * Y + ny * (reciprocal ? 5 : 0),
        w: e.label.length * 3.8 + 3,
        h: 7,
      };
    });
    const label =
      candidates.find((pos) =>
        reserved.every(
          (box) =>
            Math.abs(pos.x - box.x) >= pos.w + box.w ||
            Math.abs(pos.y - box.y) >= pos.h + box.h,
        ),
      ) ?? candidates[0];
    if (e.label) reserved.push(label);
    return {
      ...e,
      path: `M${x} ${y} Q${cx} ${cy} ${X} ${Y}`,
      lx: label.x,
      ly: label.y,
    };
  });
  return (
    <div className={scene.companion ? "graph-pair" : "graph-single"}>
      <figure className="graph-stage">
        <svg
          viewBox="0 0 336 216"
          role="img"
          aria-labelledby={id + "-title " + id + "-desc"}
        >
          <title id={id + "-title"}>{title}</title>
          <desc id={id + "-desc"}>
            {nodes
              .map((n) => n.label + (n.detail ? " " + n.detail : ""))
              .join(", ")}
            . {desc}
          </desc>
          <defs>
            {Object.entries(inks).map(([state, fill]) => (
              <marker
                key={state}
                id={id + state}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerUnits="userSpaceOnUse"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path fill={fill} d="M0 0 L8 4 L0 8 L2 4z" />
              </marker>
            ))}
          </defs>
          {geometry.map((e) => (
            <path
              key={e.u + "-" + e.v}
              data-edge={e.u + "-" + e.v}
              data-state={e.state}
              d={e.path}
              fill="none"
              stroke={inks[e.state]}
              strokeWidth={e.state === "idle" ? 1.35 : 2.35}
              strokeDasharray={e.state === "selected" ? "5 3" : undefined}
              markerEnd={
                scene.directed ? "url(#" + id + e.state + ")" : undefined
              }
            />
          ))}
          {geometry
            .filter((e) => e.label)
            .map((e) => (
              <text
                key={e.u + "-" + e.v}
                className="edge-weight"
                x={e.lx}
                y={e.ly}
                dy=".3em"
              >
                {e.label.replaceAll("-", "−")}
              </text>
            ))}
          {nodes.map((n) => (
            <g
              key={n.id}
              data-node={n.id}
              data-state={n.state}
              transform={`translate(${n.px} ${n.py})`}
            >
              {n.state === "current" && (
                <ellipse rx={n.r + 4} ry="14" fill="var(--current-halo)" />
              )}
              <ellipse
                rx={n.r}
                ry="10"
                stroke={n.color ? "var(--node-outline)" : undefined}
                data-liquid-node={id + n.id}
                data-liquid-state={JSON.stringify([
                  n.state,
                  n.detail,
                  n.label,
                  n.color,
                  n.x,
                  n.y,
                  incidentEdges.get(n.id),
                ])}
                data-liquid-fill={nodeFill(n)}
                fill={nodeFill(n)}
              />
              <text
                className="vertex-name"
                dy=".32em"
                fill={
                  n.color
                    ? "white"
                    : n.state === "idle"
                      ? "var(--warm-ink)"
                      : "var(--node-on-accent)"
                }
              >
                {n.label}
              </text>
              {n.detail && (
                <text y="23" className="node-detail">
                  {n.detail}
                </text>
              )}
            </g>
          ))}
        </svg>
        {scene.caption[i] && <figcaption>{scene.caption[i]}</figcaption>}
      </figure>
      {scene.companion && (
        <Network scene={scene.companion} i={i} title={title} />
      )}
    </div>
  );
}
