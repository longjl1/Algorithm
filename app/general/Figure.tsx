"use client";
import { motion, MotionConfig } from "motion/react";
import { heat, heatInk } from "../heat";
import type { Course } from "./model";
const bfsPoints: Record<string, number[]> = {
  A: [42, 76],
  B: [120, 39],
  C: [120, 116],
  D: [204, 36],
  E: [204, 110],
  F: [280, 76],
};
const mstPoints: Record<string, number[]> = {
  A: [52, 75],
  B: [150, 27],
  C: [150, 122],
  D: [250, 75],
};
function Network({ course, step }: { course: Course; step: number }) {
  const bfs = course.slug === "20.2",
    coords = bfs ? bfsPoints : mstPoints;
  const edges = bfs
    ? ["AB", "AC", "BD", "BE", "CE", "DF", "EF"]
    : ["AB4", "AC3", "BC2", "BD1", "CD5"];
  const visited = course.frames.slice(0, step + 1).flatMap((f) => f.values);
  const selected = course.frames
    .slice(0, step + 1)
    .map((f) => f.values.slice(0, 2).join(""));
  const current = course.frames[step].values;
  return (
    <svg viewBox="0 0 326 154" className="net-figure" aria-hidden="true">
      {edges.map((e) => {
        const [[x, y], [X, Y]] = [coords[e[0]], coords[e[1]]];
        const on = bfs
          ? visited.includes(e[1]) && visited.includes(e[0])
          : selected.includes(e.slice(0, 2));
        return (
          <g key={e}>
            <line
              x1={x}
              y1={y}
              x2={X}
              y2={Y}
              stroke={on ? heat[3] : "#dcd7df"}
              strokeWidth={on ? 2 : 1}
            />
            {!bfs && (
              <text x={(x + X) / 2 + 6} y={(y + Y) / 2 - 5}>
                {e[2]}
              </text>
            )}
          </g>
        );
      })}
      {Object.entries(coords).map(([id, [x, y]]) => (
        <g key={id}>
          {current.includes(id) && (
            <circle cx={x} cy={y} r="18" fill="#efdfec" />
          )}
          <circle
            cx={x}
            cy={y}
            r="10"
            fill={visited.includes(id) ? heat[1] : "#d7d1da"}
          />
          <text className="node-name" x={x} y={y + 3}>
            {id}
          </text>
        </g>
      ))}
    </svg>
  );
}
function Beads({ values, slug }: { values: string[]; slug: string }) {
  const occurrences = new Map<string, number>();
  return (
    <div className="beads">
      {values.map((v, j) => {
        const idx = occurrences.get(v) || 0;
        occurrences.set(v, idx + 1);
        const op = ["→", "≤", "/", "·", "∅"].includes(v);
        const c =
          slug === "2.1" ? ({ "2": 0, "4": 3, "5": 4, "7": 6 }[v] ?? 2) : j % 7;
        return (
          <motion.span
            layout="position"
            transition={{ duration: 0.26 }}
            key={v + "-" + idx}
            className={op ? "bead-operator" : "bead"}
            style={op ? {} : { background: heat[c], color: heatInk[c] }}
          >
            {v}
          </motion.span>
        );
      })}
    </div>
  );
}
function SubsequenceTable({ course, step }: { course: Course; step: number }) {
  const cells = course.frames.map((f) => f.values);
  const [row, col, x, y] = cells[step];
  const activeRow = Number(row),
    activeCol = Number(col);
  const rows = Math.max(...cells.map((c) => Number(c[0]))) + 1;
  const cols = Math.max(...cells.map((c) => Number(c[1]))) + 1;
  const seen = new Map(
    cells.slice(0, step + 1).map((c) => [c[0] + "/" + c[1], c[4]]),
  );
  return (
    <div className="dp-figure">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r}>
          {Array.from({ length: cols }, (_, j) => {
            const current = r === activeRow && j === activeCol;
            const used =
              x === y
                ? r === activeRow - 1 && j === activeCol - 1
                : (r === activeRow - 1 && j === activeCol) ||
                  (r === activeRow && j === activeCol - 1);
            const fill = current ? heat[5] : used ? heat[1] : "#e9e5e9";
            return (
              <span
                key={j}
                style={{ background: fill, color: used ? "white" : "#362b37" }}
              >
                {!r || !j ? "0" : (seen.get(r + "/" + j) ?? "·")}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
export default function Figure({
  course,
  step,
  i,
}: {
  course: Course;
  step: number;
  i: number;
}) {
  const values = course.frames[step].values;
  const table = course.slug === "16.4";
  const dp = ["14.1", "14.4"].includes(course.slug);
  const graph = course.slug === "20.2" || course.slug.startsWith("21.2");
  return (
    <MotionConfig reducedMotion="user">
      <div className="figure" role="img" aria-label={values.join(" · ")}>
        {graph ? (
          <Network course={course} step={step} />
        ) : table ? (
          <div className="array-figure">
            <div>
              {Array.from({ length: Number(values[1]) }, (_, n) => (
                <span
                  key={n}
                  style={{
                    background: n < Number(values[0]) ? heat[n % 7] : undefined,
                  }}
                />
              ))}
            </div>
            <p>
              {i ? "Capacity" : "容量"} {values[1]}　·　
              {i ? "Writes" : "本次写入"} {values[2]}
            </p>
          </div>
        ) : course.slug === "14.4" ? (
          <SubsequenceTable course={course} step={step} />
        ) : dp ? (
          <div className="dp-figure">
            {course.frames.slice(0, step + 1).map((f, n) => (
              <div key={n}>
                {f.values.map((v, j) => (
                  <span
                    key={j}
                    style={{
                      background: heat[Number(v) % 7],
                      color: heatInk[Number(v) % 7],
                      opacity: n === step ? 1 : 0.6,
                    }}
                  >
                    {v}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <Beads values={values} slug={course.slug} />
        )}
      </div>
    </MotionConfig>
  );
}
