"use client";

import { useEffect, useState } from "react";

const names = [
  ["en", "Algorithm Studios"],
  ["zh-CN", "算法工作室"],
  ["es", "Estudios de Algoritmos"],
  ["ja", "アルゴリズムスタジオ"],
  ["ko", "알고리즘 스튜디오"],
  ["ru", "Студии алгоритмов"],
] as const;

export default function StudioTitle() {
  const [frame, setFrame] = useState({
    language: 0,
    count: names[0][1].length,
  });
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let language = 0,
      count = 0,
      deleting = false;
    function tick() {
      clearTimeout(timer);
      if (document.hidden) return;
      if (preference.matches) {
        setFrame({ language: 0, count: names[0][1].length });
        return;
      }
      const length = Array.from(names[language][1]).length;
      count += deleting ? -1 : 1;
      setFrame({ language, count });
      let delay = deleting ? 55 : 100;
      if (count === length) {
        deleting = true;
        delay = 1500;
      }
      if (count === 0) {
        deleting = false;
        language = (language + 1) % names.length;
        delay = 320;
      }
      timer = window.setTimeout(tick, delay);
    }
    tick();
    preference.addEventListener("change", tick);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      preference.removeEventListener("change", tick);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  const [language, name] = names[frame.language];
  return (
    <h1 aria-label="Algorithm Studios" lang="en">
      <span aria-hidden="true" className="studio-wordmark">
        <span>{"{"}</span>
        <span lang={language}>
          {Array.from(name).slice(0, frame.count).join("")}
          <i className="typing-caret" />
        </span>
        <span>{"}"}</span>
      </span>
    </h1>
  );
}
