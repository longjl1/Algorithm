"use client";
import { ArrowUpRight } from "lucide-react";
import { Formula, MathText } from "@/components/Formula";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Play, Pause, ArrowRight, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { algorithmBook, sectionReading } from "@/lib/algorithm-book";
import { chapters, lessons, names, type Course } from "./model";
import { Header, useLanguage, MathNotes } from "./Chrome";
import LiquidDemo from "@/components/LiquidDemo";
import Figure from "./Figure";
import { chapterTransfers } from "./transfers";
import Rail from "./Rail";
export default function Reader({
  course,
  english,
}: {
  course: Course;
  english: boolean;
}) {
  const { en, i, toggle } = useLanguage(english);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const max = course.frames.length - 1,
    frame = course.frames[step];
  useEffect(() => {
    if (!playing) return;
    if (step >= max) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep((s) => s + 1), 950);
    return () => clearTimeout(timer);
  }, [step, playing, max]);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);
  const set = (s: number) => {
    setPlaying(false);
    setStep(s);
  };
  const at = lessons.findIndex((l) => l.slug === course.slug);
  const num = course.slug.split("-")[0],
    chapter = Number(num.split(".")[0]);
  const url = (s: string) =>
    "/general/" + s + "?lang=" + (en ? "en" : "zh") + "#demo";
  const variants = lessons.filter((l) => l.slug.split("-")[0] === num);
  const sort = course.slug === "2.1";
  const lines = course.source.split("\n");
  const buttonText =
    step === max
      ? en
        ? "Replay"
        : "重新演示"
      : sort && step === 0
        ? en
          ? "Insert 4"
          : "插入 4"
        : en
          ? "Next step"
          : "下一步";
  async function copy() {
    try {
      await navigator.clipboard.writeText(course.source + "\n");
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
    }
  }
  return (
    <div className="academy">
      <Header en={en} toggle={toggle} detail />
      <Rail i={i} />
      <main className="reader-main">
        <section id="demo" className="lesson-demo">
          <small>
            §{num}
            {course.advanced ? " ★" : ""}　/　
            {chapters[chapter - 1].split("|")[i]}
          </small>
          <h1>{course.title[i]}</h1>
          {variants.length > 1 && (
            <nav className="variants" aria-label={en ? "Algorithm" : "算法"}>
              {variants.map((l) => (
                <Link
                  key={l.slug}
                  aria-current={l.slug === course.slug ? "page" : undefined}
                  href={url(l.slug)}
                >
                  {num === "21.2"
                    ? l.slug === "21.2"
                      ? "Kruskal"
                      : "Prim"
                    : l.title[i]}
                </Link>
              ))}
            </nav>
          )}
          <LiquidDemo
            key={course.slug}
            frame={frame}
            step={step}
            transfers={chapterTransfers(course, step)}
          >
            <Figure course={course} step={step} i={i} />
          </LiquidDemo>
          <p className="frame-note" aria-live="polite">
            {sort
              ? (en
                  ? [
                      "Pick up 4 after the sorted prefix.",
                      "7 moves right. Hold 4 aside.",
                      "5 moves right. The next neighbor is 2.",
                      "Write 4 into the gap.",
                    ]
                  : [
                      "从有序前缀后面取出 4。",
                      "7 向右移动，4 暂时拿在手上。",
                      "5 向右移动，左边遇到 2。",
                      "把 4 放回空位。",
                    ])[step]
              : course.slug === "20.2"
                ? (en ? "Frontier at distance " : "距离起点 ") +
                  step +
                  (en ? "" : " 的前沿") +
                  "　" +
                  frame.values.join(" · ")
                : course.slug.startsWith("21.2")
                  ? (en ? "Add edge " : "加入边 ") +
                    frame.values[0] +
                    "—" +
                    frame.values[1] +
                    "　" +
                    (en ? "weight " : "权重 ") +
                    frame.values[2]
                  : course.symbols[i]}
          </p>
          <div className="transport">
            <Button
              size="custom"
              className="next-step"
              onClick={() => set(step === max ? 0 : step + 1)}
            >
              {buttonText}
              <ArrowRight size={15} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={
                playing ? (en ? "Pause" : "暂停") : en ? "Autoplay" : "连续播放"
              }
              onClick={() => {
                if (step === max) setStep(0);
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
              onValueChange={([s]) => set(s)}
            />
            <output>
              {step + 1} / {max + 1}
            </output>
          </div>
        </section>
        <section id="explanation">
          <h2>{names[i][1]}</h2>
          <p className="lead">{course.explanation[i]}</p>
          {sort && (
            <div className="prefix">
              <span>2　5　7</span> ← 4
            </div>
          )}
        </section>
        <section id="formula">
          <h2>{names[i][2]}</h2>
          <Formula tex={course.formula} />
          <p>
            <MathText>{course.symbols[i]}</MathText>
          </p>
          <aside className="time-bound">
            <h3>{en ? "Time complexity" : "时间复杂度"}</h3>
            <strong>
              <MathText>
                {course.complexity.bound
                  .replace("期望 / expected ", en ? "Expected " : "期望 ")
                  .replace("摊还 / amortized ", en ? "Amortized " : "摊还 ")
                  .replace(" upper bound", en ? " upper bound" : " 上界")
                  .replace(
                    " / butterfly",
                    en ? " per butterfly" : " / 蝶形单元",
                  )}
              </MathText>
            </strong>
            <p>
              <MathText>{course.complexity.note[i]}</MathText>
            </p>
            {chapter >= 20 && chapter <= 25 && (
              <small>
                {en ? "V = vertices · E = edges" : "V 为顶点数，E 为边数"}
              </small>
            )}
          </aside>
          <MathNotes i={i} />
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
              {copied ? <Check /> : <Copy />}
            </Button>
          </div>
          {copyFailed && (
            <p role="status">
              {en ? "Select the code to copy it." : "可选中下方代码复制。"}
            </p>
          )}
          <pre className="listing" tabIndex={0}>
            <code>
              {lines.map((line, k) => (
                <span
                  key={k}
                  className={
                    k + 1 === frame.line
                      ? "active-line"
                      : frame.highlight.includes(k + 1)
                        ? "operation-line"
                        : ""
                  }
                >
                  <i aria-hidden="true">{k + 1}</i>
                  {line}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
          <p className="result">
            <small>{en ? "Output at this step" : "当前步骤输出"}</small>
            <samp>{frame.values.join(" ")}</samp>
          </p>
          <p className="result">
            <small>{en ? "Expected final output" : "最后一行输出"}</small>
            <samp>{course.frames[max].values.join(" ")}</samp>
          </p>
          <a className="book-source" href={algorithmBook.url}>
            {sectionReading(num, en)} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </section>
        <footer className="neighbors">
          {[at - 1, at + 1].map((n, k) =>
            lessons[n] ? (
              <Link key={k} href={url(lessons[n].slug)}>
                <small>
                  {k
                    ? en
                      ? "Next experiment"
                      : "下一个实验"
                    : en
                      ? "Previous experiment"
                      : "上一个实验"}
                </small>
                {lessons[n].title[i]} {k ? <ArrowRight size={14} aria-hidden="true" /> : null}
              </Link>
            ) : (
              <span key={k} />
            ),
          )}
        </footer>
      </main>
    </div>
  );
}
