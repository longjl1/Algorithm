"use client";
import { heat, heatInk } from "../heat";
import type { Course } from "./model";
import Network from "./Network";
function Beads({
  values,
  slug,
  i,
  held,
}: {
  values: string[];
  slug: string;
  i: number;
  held?: string;
}) {
  const registers = slug === "1.1";
  return (
    <div className={registers ? "beads scan-registers" : "beads"}>
      {values.map((v, j) => {
        const op = ["→", "≤", "/", "·", "∅"].includes(v);
        const stop =
          slug === "2.1" ? ({ "2": 0, "4": 3, "5": 4, "7": 6 }[v] ?? 2) : j % 7;
        return (
          <div
            key={j}
            className={slug === "2.1" ? "insertion-slot" : "value-slot"}
          >
            <span
              data-liquid-node={op ? undefined : `slot-${j}`}
              className={op ? "bead-operator" : "bead"}
              style={op ? {} : { background: heat[stop], color: heatInk[stop] }}
            >
              {v}
            </span>
            {held && j === values.length - 1 && (
              <span
                data-liquid-node="held"
                className="bead held-bead"
                style={{ background: heat[3], color: heatInk[3] }}
              >
                {held}
              </span>
            )}
            {registers && (
              <small>
                {
                  (i ? ["Input", "Minimum so far"] : ["读入值", "当前最小值"])[
                    j
                  ]
                }
              </small>
            )}
          </div>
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
            const fill = current ? heat[5] : used ? heat[1] : "var(--muted)";
            return (
              <span
                key={j}
                data-liquid-node={`cell-${r}-${j}`}

                style={{
                  background: fill,
                  color: current
                    ? heatInk[5]
                    : used
                      ? heatInk[1]
                      : "var(--foreground)",
                }}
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
  const graph = course.frames[step].graph;
  if (graph) return <Network scene={graph} i={i} title={course.title[i]} />;
  return (
    <div
      className="figure"
      role="img"
      aria-label={
        course.slug === "1.1"
          ? i
            ? `Input ${values[0]}, minimum so far ${values[1]}`
            : `读入值 ${values[0]}，当前最小值 ${values[1]}`
          : values.join(" · ")
      }
    >
      {table ? (
        <div className="array-figure">
          <div>
            {Array.from({ length: Number(values[1]) }, (_, n) => (
              <span
                key={n}
                data-liquid-node={`slot-${n}`}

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
                  data-liquid-node={`dp-${n}-${j}`}

                  style={{
                    background: heat[Number(v) % 7],
                    color: heatInk[Number(v) % 7],
                    opacity: n === step ? 1 : 0.9,
                  }}
                >
                  {v}
                </span>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <Beads
          values={values}
          slug={course.slug}
          i={i}
          held={
            course.slug === "2.1" && values.includes("·")
              ? course.frames[0].values.at(-1)
              : undefined
          }
        />
      )}
    </div>
  );
}
