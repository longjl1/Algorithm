"use client";
import { motion, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
type Point = [number, number, number, string?];
type Node = [number, number, string, number];
type Edge = [number, number, string?, boolean?];
export type Scene =
  | {
      kind: "bars";
      labels: (string | number)[];
      values: number[];
      active: number;
    }
  | {
      kind: "grid";
      values: number[];
      cols: number;
      active: number;
      arrows: number[];
      trail: number[];
    }
  | {
      kind: "plot";
      points: Point[];
      lines: [number, number][][];
      bounds: [number, number, number, number];
      rings: [number, number, number][];
    }
  | { kind: "graph"; nodes: Node[]; edges: Edge[] }
  | { kind: "panels"; items: Scene[] };
const heat = (k: number) => (k < 0 ? "var(--edge)" : `var(--heat-${k % 7})`);
const fmt = (n: number) => Number(n.toFixed(2)).toString();
export function SceneView({
  scene,
  id,
  choice,
  onChoose,
  english,
}: {
  scene: Scene;
  id: string;
  choice: number;
  onChoose: (v: number) => void;
  english: boolean;
}) {
  const reduced = useReducedMotion(),
    duration = reduced ? 0 : 0.34;
  const ref = useRef<SVGSVGElement>(null);
  const special = id === "linear-svm" || id === "hierarchical";
  function select(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = ref.current?.getScreenCTM();
    if (!special || !matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    onChoose(
      id === "linear-svm"
        ? Math.max(0, Math.min(2, Math.round((p.x - 180) / 41)))
        : Math.max(0, Math.min(4, Math.round((90 - (p.y - 12) / 1.72) / 18))),
    );
  }
  if (scene.kind === "panels")
    return (
      <div className="ai-panels">
        {scene.items.map((s, j) => (
          <SceneView
            key={j}
            scene={s}
            id={id}
            choice={choice}
            onChoose={onChoose}
            english={english}
          />
        ))}
      </div>
    );
  if (scene.kind === "grid") {
    const lo = Math.min(0, ...scene.values),
      hi = Math.max(0.01, ...scene.values);
    const map = [
      "value-iteration",
      "policy-evaluation",
      "policy-iteration",
    ].includes(id);
    const qtable = ["sarsa", "q-learning"].includes(id);
    return (
      <div className="ai-grid-wrap">
        {qtable && (
          <div className="ai-key">
            {english ? "Rows S, T · Columns A, B" : "行 S、T · 列 A、B"}
          </div>
        )}
        <div
          className="ai-grid"
          style={{ gridTemplateColumns: `repeat(${scene.cols},1fr)` }}
        >
          {scene.values.map((v, j) => {
            const angle = scene.arrows[j],
              exit = map && (j === 2 || j === 5);
            const token = id === "self-attention" && scene.cols === 3;
            const bg = heat(Math.round((6 * (v - lo)) / (hi - lo)));
            return (
              <div
                key={j}
                className={
                  "ai-cell" +
                  (j === scene.active ? " ai-active" : "") +
                  (scene.trail.includes(j) ? " ai-trail" : "")
                }
                style={{
                  background: `color-mix(in srgb, ${bg} 24%, var(--page))`,
                }}
              >
                {exit ? (
                  <small>
                    {english ? "Exit" : "出口"} +
                    {j === 2
                      ? 4
                      : id === "policy-evaluation"
                        ? 8
                        : [2, 6, 12][choice]}
                  </small>
                ) : angle >= 0 ? (
                  <motion.span
                    className="ai-direction"
                    initial={false}
                    animate={{ rotate: angle * 90 }}
                    transition={{ duration }}
                  >
                    <ArrowRight size={15} />
                  </motion.span>
                ) : null}
                {token ? (
                  <button onClick={() => onChoose(Math.floor(j / 3))}>
                    {fmt(v)}
                  </button>
                ) : (
                  fmt(v)
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  const title = english ? "Current algorithm state" : "当前算法状态";
  return (
    <svg
      className={"ai-scene" + (special ? " ai-grab" : "")}
      ref={ref}
      viewBox="0 0 360 202"
      role="img"
      aria-label={title}
      onPointerDown={(e) => {
        if (!special) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        select(e);
      }}
      onPointerMove={(e) => {
        if (special && e.buttons === 1) select(e);
      }}
    >
      <title>{title}</title>
      {scene.kind === "bars" &&
        (() => {
          const low = Math.min(0, ...scene.values),
            high = Math.max(0.01, ...scene.values),
            y = (v: number) => 155 - (130 * (v - low)) / (high - low),
            dx = 310 / scene.values.length;
          return (
            <>
              <line x1="20" x2="340" y1={y(0)} y2={y(0)} stroke="var(--edge)" />
              {scene.values.map((v, j) => {
                const x = 25 + (j + 0.5) * dx;
                return (
                  <g key={j}>
                    <motion.rect
                      initial={false}
                      animate={{
                        y: Math.min(y(v), y(0)),
                        height: Math.max(2, Math.abs(y(v) - y(0))),
                      }}
                      transition={{ duration }}
                      x={x - dx * 0.24}
                      width={dx * 0.48}
                      rx="3"
                      fill={heat(j === scene.active ? 5 : j % 3)}
                    />
                    <text x={x} y={v >= 0 ? y(v) - 6 : y(v) + 14}>
                      {fmt(v)}
                    </text>
                    <text x={x} y="183">
                      {english
                        ? scene.labels[j]
                        : ((
                            { Banana: "香蕉", Apple: "苹果" } as Record<
                              string,
                              string
                            >
                          )[scene.labels[j]] ?? scene.labels[j])}
                    </text>
                  </g>
                );
              })}
            </>
          );
        })()}
      {scene.kind === "plot" &&
        (() => {
          const [l, r, b, t] = scene.bounds,
            X = (v: number) => 16 + (328 * (v - l)) / (r - l),
            Y = (v: number) => 184 - (166 * (v - b)) / (t - b);
          return (
            <>
              <g className="ai-axes">
                <path d={`M16 ${Y(0)}h328 M${X(0)} 18v166`} />
              </g>
              {scene.lines.map((line, j) => (
                <polyline
                  key={j}
                  points={line.map(([x, y]) => X(x) + "," + Y(y)).join(" ")}
                  fill="none"
                  stroke={j === 0 ? "var(--selected-edge)" : "var(--edge)"}
                  strokeDasharray={j === 0 ? undefined : "3 3"}
                  strokeWidth="1.6"
                />
              ))}
              {scene.rings.map(([x, y, rad], j) => (
                <motion.ellipse
                  key={j}
                  initial={false}
                  animate={{
                    cx: X(x),
                    cy: Y(y),
                    rx: (328 * rad) / (r - l),
                    ry: (166 * rad) / (t - b),
                  }}
                  transition={{ duration }}
                  fill="var(--heat-3)"
                  fillOpacity=".08"
                  stroke="var(--current-edge)"
                  strokeDasharray="3 3"
                />
              ))}
              {scene.points.map(([x, y, c, label], j) => (
                <motion.g
                  key={j}
                  initial={false}
                  animate={{ x: X(x), y: Y(y) }}
                  transition={{ duration }}
                >
                  <circle r="5.5" fill={heat(c)} />
                  {label && <text y="-10">{label}</text>}
                </motion.g>
              ))}
            </>
          );
        })()}
      {scene.kind === "graph" &&
        (() => {
          const X = (j: number) => 12 + 3.36 * scene.nodes[j][0],
            Y = (j: number) => 12 + 1.72 * scene.nodes[j][1];
          return (
            <>
              {scene.edges.map(([a, b, label, active], j) => (
                <g key={a + "-" + b}>
                  <motion.path
                    initial={false}
                    animate={{ d: `M${X(a)} ${Y(a)} L${X(b)} ${Y(b)}` }}
                    transition={{ duration }}
                    stroke={active ? "var(--current-edge)" : "var(--edge)"}
                    strokeWidth={active ? 3 : 1.4}
                  />
                  {active && id === "backprop" && (
                    <motion.path
                      key={a + "-" + b + "-gradient"}
                      d={`M${X(b)} ${Y(b)} L${X(a)} ${Y(a)}`}
                      fill="none"
                      stroke="var(--heat-5)"
                      strokeWidth="3"
                      initial={{ pathLength: reduced ? 1 : 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: reduced ? 0 : 0.55 }}
                    />
                  )}
                  {label && (
                    <text
                      className="ai-edge-label"
                      x={(X(a) + X(b)) / 2}
                      y={(Y(a) + Y(b)) / 2 - 5}
                    >
                      {label}
                    </text>
                  )}
                </g>
              ))}
              {scene.nodes.map(([, , label, c], j) => (
                <g key={j}>
                  <circle cx={X(j)} cy={Y(j)} r="7" fill={heat(c)} />
                  <text className="ai-edge-label" x={X(j)} y={Y(j) - 12}>
                    {label}
                  </text>
                </g>
              ))}
              {id === "hierarchical" && (
                <motion.line
                  initial={false}
                  animate={{
                    y1: 12 + 1.72 * (90 - choice * 18),
                    y2: 12 + 1.72 * (90 - choice * 18),
                  }}
                  x1="12"
                  x2="348"
                  transition={{ duration }}
                  stroke="var(--current-edge)"
                  strokeDasharray="4 4"
                />
              )}
            </>
          );
        })()}
    </svg>
  );
}
