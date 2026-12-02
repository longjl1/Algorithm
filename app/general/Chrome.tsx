"use client";
import { Formula } from "@/components/Formula";
import AppearanceRail from "@/components/AppearanceRail";
import Link from "next/link";
import { useEffect, useState } from "react";
import { appendix } from "./model";

function StudioWordmark() {
  return <><b>{"{ • }"}</b> Algorithm Studios</>;
}

export function useLanguage(initial: boolean) {
  const [en, setEn] = useState(initial);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "zh-CN";
  }, [en]);
  function toggle() {
    const url = new URL(window.location.href);
    url.searchParams.set("lang", en ? "zh" : "en");
    window.history.replaceState(window.history.state, "", url);
    setEn(!en);
  }
  return { en, i: Number(en), toggle };
}
export function Header({
  en,
  toggle,
  detail = false,
  directory = "/general",
}: {
  en: boolean;
  toggle: () => void;
  detail?: boolean;
  directory?: string;
}) {
  const q = "?lang=" + (en ? "en" : "zh");
  return (
    <header className="course-header">
      <Link href={"/" + q} className="studio-word">
        <StudioWordmark />
        <span className="studio-sweep" aria-hidden="true">
          <StudioWordmark />
        </span>
      </Link>
      <div>
        {detail && (
          <Link href={directory + q}>{directory === "/general" ? (en ? "Chapter index" : "章节目录") : (en ? "Experiments" : "实验目录")}</Link>
        )}
        <AppearanceRail english={en} />
        <button
          onClick={toggle}
          aria-label={en ? "切换至中文" : "Switch to English"}
        >
          {en ? "中文" : "EN"}
        </button>
      </div>
    </header>
  );
}
export function MathNotes({ i }: { i: number }) {
  return (
    <details className="math-notes">
      <summary>{i ? "Mathematical reference A–D" : "数学速查 A–D"}</summary>
      {appendix.map((a, n) => (
        <details key={a[0]}>
          <summary>
            {String.fromCharCode(65 + n)}　{a[i]}
          </summary>
          <Formula tex={a[2]} />
          <p>{a[3 + i]}</p>
        </details>
      ))}
    </details>
  );
}
