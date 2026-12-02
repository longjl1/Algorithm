"use client";
import { heat } from "../heat";
import type { Experiment } from "@/lib/machine-learning/catalog";
const dots = [
  [11, 24],
  [23, 10],
  [31, 31],
  [45, 14],
  [50, 27],
];
export default function Sketch({ kind }: { kind: Experiment }) {
  const line = (d: string) => (
    <path d={d} fill="none" stroke="var(--edge)" strokeWidth="1.2" />
  );
  return (
    <svg className="ml-sketch" viewBox="0 0 64 40" aria-hidden="true">
      {kind === "decision-tree" ? (
        <>
          {line("M31 6 16 20 M31 6 47 20 M47 20 39 33 M47 20 55 33")}
          {[
            [31, 6],
            [16, 20],
            [47, 20],
            [39, 33],
            [55, 33],
          ].map(([x, y], j) => (
            <circle
              key={j}
              cx={x}
              cy={y}
              r="3.6"
              fill={heat[[2, 0, 2, 0, 5][j]]}
            />
          ))}
        </>
      ) : (
        <>
          {kind === "knn" && line("M32 21 23 10 M32 21 31 31 M32 21 45 14")}
          {kind === "linear-regression" && line("M6 30 57 8")}
          {kind === "logistic-regression" && line("M37 4 27 36")}
          {kind === "pca" &&
            line("M6 32 59 5 M23 10 28 21 M31 31 25 22 M50 27 43 13")}
          {dots.map(([x, y], j) => (
            <circle
              key={j}
              cx={kind === "k-means" ? [14, 19, 22, 44, 50][j] : x}
              cy={kind === "linear-regression" ? [28, 19, 23, 8, 15][j] : y}
              r="3.3"
              fill={
                heat[
                  kind === "linear-regression" || kind === "pca"
                    ? 3
                    : j < 3
                      ? 0
                      : 5
                ]
              }
            />
          ))}
          {kind === "knn" && (
            <circle cx="32" cy="21" r="3.7" fill="var(--foreground)" />
          )}
        </>
      )}
    </svg>
  );
}
