"use client";
import { motion } from "motion/react";
import { useRef } from "react";
import {
  type KState,
  palette,
  groupStops,
} from "@/lib/machine-learning/kmeans";
import { heatInk } from "@/app/heat";

const directions: Record<string, [number, number]> = {
  ArrowLeft: [-4, 0],
  ArrowRight: [4, 0],
  ArrowUp: [0, -4],
  ArrowDown: [0, 4],
};

export default function KMeansPlot({
  state,
  english,
  onStart,
  onMove,
}: {
  state: KState;
  english: boolean;
  onStart?: () => void;
  onMove: (index: number, x: number, y: number) => void;
}) {
  const dragging = useRef<number | null>(null);
  const move = (index: number, x: number, y: number) =>
    onMove(
      index,
      Math.round(Math.max(24, Math.min(396, x))),
      Math.round(Math.max(24, Math.min(336, y))),
    );
  return (
    <div className="plot-wrap">
      <svg
        className="plot"
        viewBox="0 0 420 360"
        onPointerMove={(e) => {
          if (dragging.current === null) return;
          const matrix = e.currentTarget.getScreenCTM();
          if (!matrix) return;
          const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
            matrix.inverse(),
          );
          move(dragging.current, pt.x, pt.y);
        }}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        aria-label={english ? "K-Means scatter plot" : "K-Means 聚类散点图"}
      >
        {state.phase === "center" && (
          <g className="assignment-lines" key={state.step} aria-hidden="true">
            {state.points.map((p, i) => {
              const center = state.centers[p.group];
              return (
                <line
                  key={i}
                  x1={p.x}
                  y1={p.y}
                  x2={center.x}
                  y2={center.y}
                  stroke={palette[p.group]}
                  pathLength={1}
                />
              );
            })}
          </g>
        )}
        {state.points.map((p, i) => (
          <motion.g
            key={i}
            className="data-point"
            initial={false}
            animate={{ x: p.x, y: p.y }}
            transition={{ type: "spring", stiffness: 220, damping: 25 }}
            tabIndex={0}
            role="group"
            aria-label={
              english
                ? `Sample ${i + 1}, arrow keys to move`
                : `样本 ${i + 1}，方向键移动`
            }
            onKeyDown={(e) => {
              const delta = directions[e.key];
              if (!delta) return;
              e.preventDefault();
              onStart?.();
              move(i, p.x + delta[0], p.y + delta[1]);
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              onStart?.();
              dragging.current = i;
            }}
          >
            <circle r="12" fill="transparent" />
            <circle
              r="6.8"
              data-liquid-node={`point-${i}`}
              fill={palette[p.group] ?? "var(--unassigned)"}
            />
            <text y={2.5} style={{ fill: heatInk[groupStops[p.group]] }}>
              {p.group >= 0 ? String.fromCharCode(97 + p.group) : ""}
            </text>
          </motion.g>
        ))}
        {state.centers.map((c, i) => (
          <motion.g
            key={i}
            className="center"
            initial={false}
            animate={{ x: c.x, y: c.y }}
            transition={{ duration: 0.48, ease: "easeInOut" }}
          >
            <circle r="14" fill={palette[i]} data-liquid-node={`center-${i}`} />
            <text y="4" style={{ fill: heatInk[groupStops[i]] }}>
              {String.fromCharCode(65 + i)}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}
