"use client";
import {
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { heat, heatInk } from "../heat";
import {
  tree,
  type TreeNode,
  type XY,
  type Sample,
} from "@/lib/machine-learning/math";

export const color = (c: string) => heat[c === "A" ? 0 : 5];
const sx = (x: number) => 160 + 27 * x,
  sy = (y: number) => 116 - 27 * y;
const clamp = (n: number) =>
  Math.max(-3.8, Math.min(3.8, Math.round(n * 10) / 10));
export function Plot({
  children,
  en,
  title,
}: {
  children: ReactNode;
  en: boolean;
  title: string;
}) {
  return (
    <svg className="ml-plane" viewBox="0 0 320 232" aria-label={title}>
      <title>{title}</title>
      <g className="ml-grid" aria-hidden="true">
        {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
          <g key={n}>
            <path
              d={`M ${sx(n)} 16 v200 M 22 ${sy(n)} h276`}
              className={n === 0 ? "axis" : ""}
            />
          </g>
        ))}
      </g>
      <g className="ml-axis-label" aria-hidden="true">
        <text x="297" y="110">
          x
        </text>
        <text x="166" y="17">
          y
        </text>
        <text x={sx(-3)} y="130">
          −3
        </text>
        <text x={sx(3)} y="130">
          3
        </text>
      </g>
      {children}
      <desc>
        {en
          ? "Horizontal x and vertical y axes; one grid interval is one unit."
          : "横轴 x、纵轴 y，每格为一个单位。"}
      </desc>
    </svg>
  );
}
export function Segment({
  a,
  b,
  active = false,
  dashed = false,
}: {
  a: XY;
  b: XY;
  active?: boolean;
  dashed?: boolean;
}) {
  return (
    <line
      className="ml-segment"
      x1={sx(a.x)}
      y1={sy(a.y)}
      x2={sx(b.x)}
      y2={sy(b.y)}
      stroke={active ? "var(--selected-edge)" : "var(--edge)"}
      strokeDasharray={dashed ? "3 3" : undefined}
    />
  );
}
export function Dot({
  p,
  label,
  tone = heat[3],
  ink = "var(--warm-ink)",
  query = false,
  onMove,
  onSelect,
  name,
  selected = false,
}: {
  p: XY;
  label?: string;
  tone?: string;
  ink?: string;
  query?: boolean;
  selected?: boolean;
  onMove?: (p: XY) => void;
  onSelect?: () => void;
  name?: string;
}) {
  const drag = useRef<number | null>(null);
  function move(e: PointerEvent<SVGGElement>) {
    if (drag.current !== e.pointerId || !onMove) return;
    const matrix = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!matrix) return;
    const v = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    onMove({ x: clamp((v.x - 160) / 27), y: clamp((116 - v.y) / 27) });
  }
  function key(e: KeyboardEvent<SVGGElement>) {
    if (onSelect && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onSelect();
    }
    if (!onMove) return;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-0.2, 0],
      ArrowRight: [0.2, 0],
      ArrowUp: [0, 0.2],
      ArrowDown: [0, -0.2],
    };
    if (delta[e.key]) {
      e.preventDefault();
      onMove({
        x: clamp(p.x + delta[e.key][0]),
        y: clamp(p.y + delta[e.key][1]),
      });
    }
  }
  const interactive = !!(onSelect || onMove);
  return (
    <g
      transform={`translate(${sx(p.x)},${sy(p.y)})`}
      className={onMove ? "ml-draggable" : onSelect ? "ml-selectable" : ""}
      tabIndex={interactive ? 0 : undefined}
      role={onSelect ? "button" : onMove ? "group" : undefined}
      aria-label={name}
      aria-pressed={onSelect ? selected : undefined}
      onKeyDown={key}
      onClick={onSelect}
      onPointerDown={(e) => {
        if (onMove) {
          drag.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerMove={move}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
    >
      {interactive && <circle r="14" fill="transparent" />}
      {(query || selected) && (
        <circle
          r="13"
          fill="none"
          stroke="var(--foreground)"
          strokeDasharray={query ? "2 3" : undefined}
        />
      )}
      <circle r={label ? 8 : 5} fill={tone} />
      {label && (
        <text textAnchor="middle" dy="3.3" fill={ink}>
          {label}
        </text>
      )}
    </g>
  );
}
export function LabeledDot({
  p,
  ...props
}: { p: Sample } & Omit<Parameters<typeof Dot>[0], "p">) {
  return (
    <Dot
      p={p}
      label={p.label}
      tone={color(p.label)}
      ink={heatInk[p.label === "A" ? 0 : 5]}
      {...props}
    />
  );
}
export function TreeFigure({
  path,
  step,
  en,
}: {
  path: TreeNode[];
  step: number;
  en: boolean;
}) {
  function nodeView(
    n: TreeNode,
    x: number,
    y: number,
    gap: number,
    depth: number,
  ): ReactNode {
    const split = n.split;
    const active = step === 3 && path.includes(n);
    const visible = depth <= step;
    return (
      <g key={x + "-" + y} opacity={visible ? 1 : 0.45}>
        {split &&
          [split.left, split.right].map((child, i) => {
            const dx = (i ? 1 : -1) * gap;
            const taken = active && path.includes(child);
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={y + 8}
                  x2={x + dx}
                  y2={y + 47}
                  stroke={taken ? "var(--current-edge)" : "var(--edge)"}
                  strokeWidth={taken ? 3 : 1.2}
                />
                <text
                  x={x + dx * 0.53 + (i ? 5 : -5)}
                  y={y + 24}
                  className="ml-branch"
                >
                  {i ? ">" : "≤"}
                </text>
                {nodeView(child, x + dx, y + 56, gap / 2, depth + 1)}
              </g>
            );
          })}
        <circle
          cx={x}
          cy={y}
          r={split ? 8 : 10}
          fill={split ? "var(--foreground)" : color(n.prediction)}
        />
        {split ? (
          <text x={x} y={y - 13} className="ml-condition">
            {split.axis} ≤ {split.cut}
          </text>
        ) : (
          <text x={x} y={y + 3.5} fill={heatInk[n.prediction === "A" ? 0 : 5]}>
            {n.prediction}
          </text>
        )}
      </g>
    );
  }
  return (
    <svg
      className="ml-tree"
      viewBox="0 0 230 163"
      role="img"
      aria-label={
        en
          ? "Full decision tree, left branches satisfy the test"
          : "完整决策树，左分支满足节点条件"
      }
    >
      {nodeView(tree, 115, 25, 55, 0)}
    </svg>
  );
}
