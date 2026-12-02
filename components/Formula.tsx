import { memo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import "./formula.css";

export const Formula = memo(function Formula({
  tex,
  inline = false,
}: {
  tex: string;
  inline?: boolean;
}) {
  const html = katex.renderToString(tex, {
    displayMode: !inline,
    output: "htmlAndMathml",
    trust: false,
    throwOnError: true,
  });
  if (inline) return <span dangerouslySetInnerHTML={{ __html: html }} />;
  return (
    <div
      className="lab-math"
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
});

export function MathText({ children }: { children: string }) {
  return (
    <>
      {children
        .split(/\\\((.*?)\\\)/g)
        .map((part, i) =>
          i % 2 ? <Formula key={i} inline tex={part} /> : part,
        )}
    </>
  );
}
