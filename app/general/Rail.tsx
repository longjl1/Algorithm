"use client";
import { motion, useSpring, useTransform } from "motion/react";
import { useLayoutEffect, useState } from "react";
import { names, sectionIds } from "./model";

const spacing = 44;

export default function Rail({ i }: { i: number }) {
  const [active, setActive] = useState(0);
  // Critical damping keeps both ends responsive without overshooting a stop.
  const leading = useSpring(0, { stiffness: 625, damping: 50, mass: 1 });
  const trailing = useSpring(0, { stiffness: 324, damping: 36, mass: 1 });

  // Two ends following the same target create a little stretch in either direction.
  const transform = useTransform(() => {
    const head = leading.get();
    const lag = Math.max(-9, Math.min(9, head - trailing.get()));
    const length = 1 + Math.abs(lag) / 12;
    return `translateY(${head - lag / 2}px) scale(${1 / Math.sqrt(length)}, ${length})`;
  });

  useLayoutEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)!);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous: number | undefined;

    function measure() {
      frame = 0;
      const line = window.innerHeight / 3;
      const band = Math.min(88, window.innerHeight / 10);
      let index = 0;
      let position = 0;
      for (let n = 1; n < sections.length; n++) {
        const distance = line - sections[n].getBoundingClientRect().top;
        if (distance >= 0) index = n;
        const t = Math.min(1, Math.max(0, (distance + band) / (2 * band)));
        position += t * t * (3 - 2 * t);
      }
      setActive(index);
      const target = spacing * (preference.matches ? index : position);
      if (
        previous === undefined ||
        preference.matches ||
        Math.abs(target - previous) > spacing
      ) {
        leading.jump(target);
        trailing.jump(target);
      } else if (target !== previous) {
        leading.set(target);
        trailing.set(target);
      }
      previous = target;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    sections.forEach((section) => observer.observe(section));
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
    };
  }, [leading, trailing]);

  return (
    <nav
      className="section-rail"
      aria-label={i ? "Lesson sections" : "本课段落"}
    >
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
      <motion.i
        aria-hidden="true"
        className="rail-drop"
        style={{ transform }}
      />
    </nav>
  );
}
