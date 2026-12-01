"use client";
import { type CSSProperties, useId, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { lessons, chapters, parts } from "./model";
import AlgorithmBookCitation from "@/components/AlgorithmBookCitation";
import { Header, MathNotes, useLanguage } from "./Chrome";
import { heat } from "../heat";

export default function Index({ english }: { english: boolean }) {
  const { en, i, toggle } = useLanguage(english);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase().replace(/^§\s*/, "");
  const href = (slug: string) =>
    "/general/" + slug + "?lang=" + (en ? "en" : "zh") + "#demo";
  const matches = lessons.filter((l) =>
    [l.slug, ...l.title, chapters[Number(l.slug.split(".")[0]) - 1]]
      .join(" ")
      .toLowerCase()
      .includes(term),
  );
  return (
    <div className="academy">
      <Header en={en} toggle={toggle} />
      <main className="index-main">
        <div className="index-title">
          <div>
            <small>{en ? "CHAPTER INDEX" : "章节目录"}</small>
            <h1>{en ? "General Algorithms" : "通用算法"}</h1>
            <p>{en ? "35 chapters · 135 sections" : "35 章 · 135 节"}</p>
          </div>
          <IndexMark />
        </div>
        <div className="index-actions">
          <Link className="start-link" href={href("2.1")}>
            {en ? "Try insertion sort" : "从插入排序开始"}　↗
          </Link>
          <label className="course-search">
            <Search size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={en ? "Search by algorithm or section number" : "按算法名称或节号搜索"}
              placeholder={en ? "Name or section number" : "算法名或节号"}
            />
          </label>
        </div>
        {parts.map(([first, last, zh, eng], p) => {
          const partMatches = matches.filter(
            (l) =>
              Number(l.slug.split(".")[0]) >= first &&
              Number(l.slug.split(".")[0]) <= last,
          );
          if (!partMatches.length) return null;
          return (
            <section className="part" key={first}>
              <h2>
                <span style={{ color: heat[p] }}>●</span>
                {en ? eng : zh}
              </h2>
              <div>
                {chapters.slice(first - 1, last).map((ch, j) => {
                  const n = first + j,
                    group = partMatches.filter((l) =>
                      l.slug.startsWith(n + "."),
                    );
                  if (!group.length) return null;
                  return (
                    <details
                      className="chapter"
                      key={n + (term ? "filtered" : "full")}
                      open={term ? true : undefined}
                    >
                      <summary>
                        <small>{String(n).padStart(2, "0")}</small>
                        {ch.split("|")[i]}
                        <span>＋</span>
                      </summary>
                      <div>
                        {group.map((l) => (
                          <Link key={l.slug} href={href(l.slug)}>
                            <small>
                              §{l.slug.split("-")[0]}
                              {l.advanced ? " ★" : ""}
                            </small>
                            {l.title[i]} <span>↗</span>
                          </Link>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>
          );
        })}
        {!matches.length && (
          <p role="status">
            {en ? "No matching sections." : "没有匹配的小节。"}
          </p>
        )}
        <MathNotes i={i} />
        <footer>
          <h2>{en ? "Further reading" : "延伸阅读"}</h2>
          <p>
            {en
              ? "Algorithm Studios uses interactive models and Python examples to explore algorithms. Section numbers point to related reading in the book."
              : "Algorithm Studios 用交互模型和 Python 示例讲解算法。节号可用于查找教材中的对应内容。"}
          </p>
          <AlgorithmBookCitation english={en} />
        </footer>
      </main>
    </div>
  );
}
// Each strand samples the same traveling wave a little later than the one in front.
const waveDuration = 5.4;
const waveColumns = 21;
const strands = [
  { lag: 0.16, radius: 1.3, opacity: 0.36, y: 44 },
  { lag: 0.08, radius: 1.85, opacity: 0.65, y: 48 },
  { lag: 0, radius: 2.65, opacity: 1, y: 52 },
];

function IndexMark() {
  const gradient = useId();
  return (
    <svg className="index-mark" viewBox="0 0 180 100" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="6" x2="174">
          {heat.map((color, n) => (
            <stop key={color} offset={n / (heat.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <g fill={`url(#${gradient})`} style={{ "--wave-period": `${waveDuration}s` } as CSSProperties}>
        {strands.map(({ lag, radius, opacity, y }) => (
          <g key={lag} opacity={opacity}>
            {Array.from({ length: waveColumns }, (_, column) => {
              const x = column / (waveColumns - 1);
              const amplitude = 9 + 15 * Math.sin(Math.PI * x);
              const phase = 2 - 1.2 * x - lag;
              const offset = -amplitude * Math.cos(2 * Math.PI * phase);
              return (
                <circle
                  key={column}
                  cx={6 + x * 168}
                  cy={y}
                  r={radius}
                  transform={`translate(0 ${offset.toFixed(3)})`}
                  style={{
                    "--wave-amplitude": `${amplitude.toFixed(3)}px`,
                    animationDelay: `${(-phase * waveDuration).toFixed(3)}s`,
                  } as CSSProperties}
                />
              );
            })}
          </g>
        ))}
      </g>
    </svg>
  );
}
