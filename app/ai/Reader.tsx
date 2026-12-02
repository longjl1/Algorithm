"use client";
import { Formula, MathText } from "@/components/Formula";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Pause,
  Play,
} from "lucide-react";
import { MotionConfig } from "motion/react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Header, useLanguage } from "../general/Chrome";
import Rail from "../general/Rail";
import { names } from "../general/model";
import type { Work } from "../machine-learning/Workbench";
import type { Pair } from "@/lib/machine-learning/catalog";
export type Reading = {
  id: string;
  name: Pair;
  question: Pair;
  category: Pair;
  hint: Pair;
  explanation: Pair;
  equation: string;
  symbols: Pair;
  complexity: Pair;
};
export function useSession(english: boolean) {
  const lang = useLanguage(english);
  const [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false);
  const seek = (n: number) => {
    setPlaying(false);
    setStep(n);
  };
  return { ...lang, step, setStep, playing, setPlaying, seek };
}
export function LabReader({
  entry,
  experiments,
  moduleId,
  program,
  work,
  sources,
  session,
}: {
  entry: Reading;
  experiments: readonly { id: string; name: Pair }[];
  moduleId: string;
  program: string;
  work: Work;
  sources: { label: string; url: string }[];
  session: ReturnType<typeof useSession>;
}) {
  const ix = experiments.findIndex((e) => e.id === entry.id);
  const { en, i, toggle, step, setStep, playing, setPlaying, seek } = session;
  const [copyState, setCopyState] = useState("");
  const max = work.stages.length - 1,
    current = work.stages[Math.min(step, max)];
  useEffect(() => {
    if (!playing) return;
    if (step >= max) {
      setPlaying(false);
      return;
    }
    const clock = setTimeout(() => setStep((n) => Math.min(n + 1, max)), 1450);
    return () => clearTimeout(clock);
  }, [playing, step, max]);

  const inputs = Object.entries(work.inputs).map(
    ([name, value]) => name + " = " + JSON.stringify(value),
  );
  const lines = [...inputs, "", ...program.split("\n")];
  const active = lines.findIndex((line) =>
    line.endsWith("# @" + current.marker),
  );
  const clean = lines.map((line) => line.replace(/\s+# @\w+$/, ""));
  async function copy() {
    try {
      await navigator.clipboard.writeText(clean.join("\n"));
      setCopyState("ok");
    } catch {
      setCopyState("manual");
    }
  }
  useEffect(() => {
    setCopyState("");
  }, [step, work.result]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="academy ml-reader">
        <Header en={en} toggle={toggle} detail directory={"/" + moduleId} />
        <Rail i={i} />
        <main className="reader-main">
          <section id="demo" className="lesson-demo">
            <small>
              {names[i][0]}　/　{entry.category[i]}
            </small>
            <h1>{entry.name[i]}</h1>
            <p className="ml-question">{entry.question[i]}</p>
            <div className="ml-canvas">{work.plot}</div>
            {entry.hint[i] && <p className="ml-hint">{entry.hint[i]}</p>}
            {work.control}
            <p className="frame-note" aria-live={playing ? "off" : "polite"}>
              {current.note}
            </p>
            <div className="transport">
              <Button
                size="custom"
                className="next-step"
                onClick={() => seek(step >= max ? 0 : step + 1)}
              >
                {step >= max
                  ? en
                    ? "Replay"
                    : "再试一次"
                  : work.stages[step + 1].action}
                <ArrowRight size={15} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={
                  playing
                    ? en
                      ? "Pause"
                      : "暂停"
                    : en
                      ? "Autoplay"
                      : "连续播放"
                }
                onClick={() => {
                  if (step >= max) setStep(0);
                  setPlaying(!playing);
                }}
              >
                {playing ? <Pause /> : <Play />}
              </Button>
              <Slider
                aria-label={en ? "Scrub steps" : "拖动查看步骤"}
                min={0}
                max={max}
                step={1}
                value={[step]}
                onValueChange={([n]) => seek(n)}
              />
              <output>
                {step + 1} / {max + 1}
              </output>
            </div>
          </section>
          <section id="explanation">
            <h2>{names[i][1]}</h2>
            <p className="lead">{entry.explanation[i]}</p>
          </section>
          <section id="formula">
            <h2>{names[i][2]}</h2>
            <Formula tex={entry.equation} />
            <p>
              <MathText>{entry.symbols[i]}</MathText>
            </p>
            <div className="ml-calculation">
              {work.calculation ? (
                <Formula tex={work.calculation} />
              ) : (
                <p>
                  {en
                    ? "J becomes available after the first assignment."
                    : "第一次分配样本后即可计算 J。"}
                </p>
              )}
            </div>
            <aside className="time-bound">
              <strong>{en ? "Time complexity" : "时间复杂度"}</strong>
              <p>
                <MathText>{entry.complexity[i]}</MathText>
              </p>
            </aside>
          </section>
          <section id="code">
            <div className="code-title">
              <h2>
                {names[i][3]} <small>Python</small>
              </h2>
              <Button
                size="icon"
                variant="ghost"
                aria-label={en ? "Copy Python" : "复制 Python"}
                onClick={copy}
              >
                {copyState === "ok" ? <Check /> : <Copy />}
              </Button>
            </div>
            {copyState === "manual" && (
              <p role="status">
                {en
                  ? "Select the code below to copy it."
                  : "可选中下方代码复制。"}
              </p>
            )}
            <pre className="listing" tabIndex={0}>
              <code>
                {clean.map((line, j) => (
                  <span
                    key={j}
                    className={
                      j === (active < 0 ? 0 : active) ? "active-line" : ""
                    }
                  >
                    <i aria-hidden="true">{j + 1}</i>
                    {line}
                    {"\n"}
                  </span>
                ))}
              </code>
            </pre>
            <p className="result">
              <small>
                {work.sequence
                  ? (en ? "Python output at step " : "当前步 Python 输出 · ") +
                    (step + 1)
                  : en
                    ? "Python output"
                    : "Python 输出"}
              </small>
              <samp>{work.result}</samp>
            </p>
            {sources.map(({ url, label }) => (
              <a key={url} className="book-source" href={url}>
                {en ? "Further reading" : "延伸阅读"} · {label}{" "}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </section>
          <footer className="neighbors">
            {[ix - 1, ix + 1]
              .filter((j) => experiments[j])
              .map((j) => (
                <Link
                  key={j}
                  href={
                    "/" +
                    moduleId +
                    "/" +
                    experiments[j].id +
                    "?lang=" +
                    (en ? "en" : "zh") +
                    "#demo"
                  }
                >
                  <small>
                    {j < ix
                      ? en
                        ? "Previous experiment"
                        : "上一个实验"
                      : en
                        ? "Next experiment"
                        : "下一个实验"}
                  </small>
                  {experiments[j].name[i]}
                </Link>
              ))}
          </footer>
        </main>
      </div>
    </MotionConfig>
  );
}
