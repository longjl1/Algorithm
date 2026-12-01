"use client";
import { motion, useSpring, useTransform } from "motion/react";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { names, sectionIds } from "./model";

// Offsets in pixels from the point of contact.
const droplets = [
  [-6, -5],
  [4, -8],
  [9, 1],
  [-4, 5],
];

export default function Rail({ i }: { i: number }) {
  const [active, setActive] = useState(0);
  const splash = useRef<HTMLSpanElement>(null);
  // Critical damping keeps both ends responsive without overshooting a stop.
  const leading = useSpring(0, { stiffness: 625, damping: 50, mass: 1 });
  const trailing = useSpring(0, { stiffness: 324, damping: 36, mass: 1 });

  // Two ends following the same target create a little stretch in either direction.
  const transform = useTransform(() => {
    const head = leading.get();
    const lag = Math.max(-0.18, Math.min(0.18, head - trailing.get()));
    const length = 1 + 3 * Math.abs(lag);
    return `translateY(calc(${head - lag / 2} * var(--rail-step))) scale(${1 / Math.sqrt(length)}, ${length})`;
  });

  useLayoutEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)!);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous: number | undefined;

    let lastContact = 0;
    let bursts: Animation[] = [];
    function clearBurst() {
      bursts.forEach((animation) => animation.cancel());
      bursts = [];
    }
    const unsubscribe = leading.on("change", (head) => {
      const stop = Math.round(head);
      const origin = splash.current;
      if (
        !origin ||
        preference.matches ||
        stop === lastContact ||
        Math.abs(head - stop) > 0.08
      )
        return;
      const direction = Math.sign(stop - lastContact);
      lastContact = stop;
      clearBurst();
      origin.style.transform = `translateY(calc(${stop} * var(--rail-step)))`;
      bursts = droplets.map(([dx, dy], n) =>
        origin.children[n].animate(
          [
            { opacity: 0.8, transform: "translate(0, 0) scale(1)" },
            {
              opacity: 0,
              transform: `translate(${dx}px, ${dy * direction}px) scale(0.35)`,
            },
          ],
          { duration: 190 + n * 12, easing: "ease-out" },
        ),
      );
    });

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
      const target = preference.matches ? index : position;
      if (
        previous === undefined ||
        preference.matches ||
        Math.abs(target - previous) > 1
      ) {
        lastContact = index;
        clearBurst();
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
      unsubscribe();
      clearBurst();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", schedule);
    };
  }, [leading, trailing]);

  return (
    <nav
      className="section-rail"
      aria-label={i ? "Experiment sections" : "实验段落导航"}
    >
      {sectionIds.map((id, n) => (
        <a
          key={id}
          style={{ "--stop": n } as CSSProperties}
          href={"#" + id}
          aria-current={active === n ? "location" : undefined}
          aria-label={names[i][n]}
        >
          <span className="rail-caption">{names[i][n]}</span>
        </a>
      ))}
      <motion.i
        aria-hidden="true"
        className="rail-drop"
        style={{ transform }}
      />
      <span aria-hidden="true" className="rail-splash" ref={splash}>
        {droplets.map((_, n) => (
          <i key={n} />
        ))}
      </span>
    </nav>
  );
}
