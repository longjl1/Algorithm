"use client";
import { useState, useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { LabReader, useSession } from "./Reader";
import { directory, sourceLinks, type Entry } from "./catalog";
import { SceneView, type Scene } from "./Scene";
import "./scene.css";

type Frame = {
  scene: Scene;
  line: number;
  tex: string;
  note: [string, string];
  out: string;
};
type Data = { program: string; variants: Frame[][] };
const masks = [292, 448, 16];
function Convolution({
  mask,
  step,
  setMask,
  seek,
  en,
}: {
  mask: number;
  step: number;
  setMask: (m: number) => void;
  seek: (n: number) => void;
  en: boolean;
}) {
  const drag = useRef<{
    x: number;
    y: number;
    id: number;
    moved: boolean;
  } | null>(null);
  function windowAt(x: number, y: number, el: HTMLElement) {
    const rect = el.getBoundingClientRect();
    return (
      (y - rect.top > rect.height / 2 ? 2 : 0) +
      (x - rect.left > rect.width / 2 ? 1 : 0)
    );
  }
  const output = (j: number) => {
    const k = Math.floor(j / 2) * 3 + (j % 2);
    return (
      -((mask >> k) & 1) +
      ((mask >> (k + 1)) & 1) -
      ((mask >> (k + 3)) & 1) +
      ((mask >> (k + 4)) & 1)
    );
  };
  return (
    <div className="ai-pixel-panel">
      <div
        className="ai-pixels"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          const idx = (e.target as HTMLElement).closest("button")?.dataset
            .pixel;
          if (idx === undefined) return;
          drag.current = { x: e.clientX, y: e.clientY, id: +idx, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) d.moved = true;
          if (d.moved) seek(windowAt(e.clientX, e.clientY, e.currentTarget));
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerUp={() => {
          const d = drag.current;
          if (d && !d.moved) setMask(mask ^ (1 << d.id));
          drag.current = null;
        }}
      >
        {Array.from({ length: 9 }, (_, j) => (
          <button
            key={j}
            data-pixel={j}
            aria-label={(en ? "Pixel " : "像素 ") + (j + 1)}
            aria-pressed={!!(mask & (1 << j))}
            onClick={(e) => {
              if (e.detail === 0) setMask(mask ^ (1 << j));
            }}
            onKeyDown={(e) => {
              const offset = (
                {
                  ArrowRight: 1,
                  ArrowLeft: -1,
                  ArrowUp: -2,
                  ArrowDown: 2,
                } as Record<string, number>
              )[e.key];
              if (offset) {
                e.preventDefault();
                seek(Math.max(0, Math.min(3, step + offset)));
              }
            }}
          >
            {(mask >> j) & 1}
          </button>
        ))}
        <span
          className="ai-window"
          style={{
            transform: `translate(${(step % 2) * 50}%,${Math.floor(step / 2) * 50}%)`,
          }}
        />
      </div>
      <div className="ai-kernel" aria-label={en ? "Kernel" : "卷积核"}>
        −1　1
        <br />
        −1　1
      </div>
      <div className="ai-outputs">
        {[0, 1, 2, 3].map((j) => (
          <button key={j} aria-pressed={step === j} onClick={() => seek(j)}>
            {output(j)}
          </button>
        ))}
      </div>
    </div>
  );
}
export default function Experiment({
  entry,
  data,
  english,
}: {
  entry: Entry;
  data: Data;
  english: boolean;
}) {
  const session = useSession(english),
    { en, i, step, seek } = session;
  const [choice, setChoice] = useState(0),
    [mask, setMask] = useState(masks[0]);
  const frames = data.variants[choice],
    idx = Math.min(step, frames.length - 1),
    frame = frames[idx];
  const conv = entry.id === "convolution";
  function choose(n: number) {
    setChoice(n);
    if (conv) setMask(masks[n]);
    seek(
      entry.id === "hierarchical"
        ? data.variants[n].length - 1
        : Math.min(idx, data.variants[n].length - 1),
    );
  }
  const labels = entry.options.map((o) => o[i]),
    label =
      conv && !masks.includes(mask)
        ? en
          ? "Custom"
          : "自定义"
        : labels[choice];
  const param = (
    <div className="ai-parameter">
      <label>{entry.hint[i]}</label>
      {entry.options.length > 4 ||
      entry.id === "hierarchical" ||
      entry.id === "linear-svm" ? (
        <div className="ml-dial">
          <Slider
            aria-label={entry.hint[i]}
            aria-valuetext={label}
            min={0}
            max={labels.length - 1}
            value={[choice]}
            onValueChange={([n]) => choose(n)}
          />
          <output>{label}</output>
        </div>
      ) : (
        <div className="ai-options">
          {labels.map((s, j) => (
            <button
              key={j}
              aria-pressed={s === label}
              onClick={() => choose(j)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
  let result = frame.out,
    calculation = frame.tex;
  if (conv) {
    const r = Math.floor(idx / 2),
      c = idx % 2,
      k = r * 3 + c,
      p = [k, k + 1, k + 3, k + 4].map((j) => (mask >> j) & 1),
      v = -p[0] + p[1] - p[2] + p[3];
    result = `Y ${r} ${c} = ${v}`;
    calculation = `Y_{${r},${c}}=-${p[0]}+${p[1]}-${p[2]}+${p[3]}=${v}`;
  }
  const stages = frames.map((f, j) => ({
    action: f.note[i],
    note: f.note[i] + " · " + (conv && j === idx ? result : f.out),
    marker: "f" + f.line,
  }));
  const markerLines = new Set(frames.map((f) => f.line));
  const program = data.program
    .split("\n")
    .map((s, j) => s + (markerLines.has(j + 1) ? "  # @f" + (j + 1) : ""))
    .join("\n");
  const [book, section] = entry.reading.split(" ");
  const standard = sourceLinks[book as keyof typeof sourceLinks];
  const sources = standard
    ? [
        {
          label: standard.label + " · §" + section,
          url: entry.sourceUrl ?? standard.url,
        },
      ]
    : book === "DBSCAN"
      ? [
          {
            label: "Ester et al. · DBSCAN (1996)",
            url: "https://cdn.aaai.org/KDD/1996/KDD96-037.pdf",
          },
        ]
      : [
          {
            label:
              "Mnih et al. · Human-level control through deep reinforcement learning (2015)",
            url: "https://doi.org/10.1038/nature14236",
          },
        ];
  return (
    <LabReader
      session={session}
      entry={{ ...entry, hint: ["", ""] }}
      experiments={directory(entry.module)}
      moduleId={entry.module}
      program={program}
      sources={sources}
      work={{
        sequence: true,
        plot: conv ? (
          <Convolution
            mask={mask}
            step={idx}
            setMask={(v) => {
              setMask(v);
              seek(idx);
            }}
            seek={seek}
            en={en}
          />
        ) : (
          <SceneView
            scene={frame.scene}
            id={entry.id}
            choice={choice}
            onChoose={choose}
            english={en}
          />
        ),
        control: param,
        inputs: conv ? { choice, mask } : { choice },
        result,
        calculation,
        stages,
      }}
    />
  );
}
