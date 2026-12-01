"use client";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useState } from "react";
import { names, sectionIds } from "./model";

export default function Rail({ i }: { i: number }) {
  const [active, setActive] = useState(0);
  const progress = useMotionValue(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    let frame = 0;
    function measure() {
      frame = 0;
      const line = window.innerHeight / 3;
      let index = 0,
        value = 0;
      for (let n = 1; n < 4; n++) {
        const top = document
          .getElementById(sectionIds[n])!
          .getBoundingClientRect().top;
        if (top <= line) index = n;
        const ratio = Math.min(1, Math.max(0, (line + 48 - top) / 96));
        value += ratio * ratio * (3 - 2 * ratio);
      }
      setActive(index);
      progress.set(reduce ? index : value);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [progress, reduce]);
  const ink = useTransform(progress, (value) => {
    const y = 22 + 44 * value;
    const stretch = reduce ? 0 : Math.sin(Math.PI * (value % 1)) * 12;
    const ry = 7 + stretch,
      rx = 4 - stretch / 14;
    return `M 9 ${y - ry} C ${9 + rx * 1.8} ${y - ry}, ${9 + rx * 0.45} ${y - 2}, ${9 + rx} ${y + 2} S 14 ${y + ry}, 9 ${y + ry} S 5 ${y + 7}, ${9 - rx} ${y} S 4 ${y - ry}, 9 ${y - ry} Z`;
  });
  return (
    <nav
      className="section-rail"
      aria-label={i ? "Lesson sections" : "本课段落"}
    >
      <svg width="18" height="176" aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <rect
            key={n}
            x="7"
            y={18 + n * 44}
            width="4"
            height="8"
            rx="2"
            fill="#c6becb"
          />
        ))}
        <motion.path d={ink} fill="#873f90" />
      </svg>
      {sectionIds.map((id, n) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={active === n ? "location" : undefined}
          aria-label={names[i][n]}
        >
          <span>{names[i][n]}</span>
        </a>
      ))}
    </nav>
  );
}
