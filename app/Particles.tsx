"use client";
import { useEffect, useRef } from "react";
import { readCanvasPalette } from "./heat";
export type Trail = {
  from: [number, number];
  to: [number, number];
  color?: string;
  arc?: number;
  delay?: number;
};
export function ParticleCanvas({
  logicalWidth,
  logicalHeight,
  paths,
  anchors,
  eventKey,
  idle,
  reward = 0,
}: {
  logicalWidth: number;
  logicalHeight: number;
  paths: Trail[];
  anchors: number[][];
  eventKey: number;
  idle: boolean;
  reward?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signature = JSON.stringify({ paths, anchors, eventKey, idle, reward });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let palette = readCanvasPalette(canvas);
    let frame = 0;
    let visible = true;
    let started: number | null = null;
    let width = 1;
    let height = 1;
    let dpr = 1;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    // Read slot layout once per resize. Motion may be translating the actual ball during insertion.
    let slots: number[][] = [];
    function syncSize() {
      resize();
      slots = Array.from(
        host!.querySelectorAll<HTMLElement>(".sort-ball"),
        (ball) => [
          ball.offsetLeft + ball.offsetWidth / 2,
          ball.offsetTop + ball.offsetHeight / 2,
        ],
      );
    }
    const point = (value: number[]) => {
      if (slots.length)
        return slots[Math.round((value[0] - 50) / 100)] ?? [0, 0];
      const scale = Math.min(width / logicalWidth, height / logicalHeight);
      return [
        (width - scale * logicalWidth) / 2 + value[0] * scale,
        (height - scale * logicalHeight) / 2 + value[1] * scale,
      ];
    };
    const dot = (
      x: number,
      y: number,
      radius: number,
      alpha: number,
      color = palette.ink,
    ) => {
      context.globalAlpha = alpha;
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };
    const drawStill = () => {
      context.clearRect(0, 0, width, height);
      anchors.forEach((anchor, i) => {
        const [x, y] = point(anchor);
        const angle = i * 2.17;
        dot(x + Math.cos(angle) * 13, y + Math.sin(angle) * 13, 1.1, 0.42);
      });
      context.globalAlpha = 1;
    };
    const draw = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      context.clearRect(0, 0, width, height);
      if (started === null) started = now;
      const elapsed = now - started;
      const active = eventKey > 0 && paths.length > 0 && elapsed < 1850;
      if (active) {
        paths.forEach((path, pathIndex) => {
          const [x1, y1] = point(path.from);
          const [x2, y2] = point(path.to);
          const dx = x2 - x1;
          const dy = y2 - y1;
          const length = Math.max(1, Math.hypot(dx, dy));
          const nx = -dy / length;
          const ny = dx / length;
          const count = reward ? 17 : 12;
          for (let i = 0; i < count; i++) {
            const progress =
              elapsed / 820 -
              i * 0.045 -
              (path.delay ?? (pathIndex % 4) * 0.02);
            if (progress < 0 || progress > 1) continue;
            const eased = 1 - (1 - progress) ** 3;
            const spread =
              Math.sin((i + 1) * 12.43 + pathIndex) * (2.5 + reward * 1.8);
            const x = x1 + dx * eased + nx * spread;
            const y =
              y1 +
              dy * eased +
              ny * spread -
              Math.sin(eased * Math.PI) * (path.arc ?? 0);
            dot(
              x,
              y,
              1 + (i % 3) * 0.35,
              Math.sin(progress * Math.PI) * 0.82,
              path.color ?? (reward ? palette.reward : palette.ink),
            );
          }
        });
      }
      if (!active || idle) {
        anchors.forEach((anchor, i) => {
          const [x, y] = point(anchor);
          for (let j = 0; j < 2; j++) {
            const angle = now * 0.00035 + i * 1.71 + j * Math.PI;
            dot(
              x + Math.cos(angle) * (12 + j * 2),
              y + Math.sin(angle) * (12 + j * 2),
              0.8 + j * 0.25,
              0.28,
            );
          }
        });
      }
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (preference.matches) drawStill();
      else if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    syncSize();
    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      start();
    });
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: "80px" },
    );
    const visibility = () =>
      document.hidden ? cancelAnimationFrame(frame) : start();
    const themeObserver = new MutationObserver(() => {
      palette = readCanvasPalette(canvas);
      start();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    resizeObserver.observe(host);
    intersectionObserver.observe(canvas);
    preference.addEventListener("change", start);
    document.addEventListener("visibilitychange", visibility);
    start();
    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      preference.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [signature, logicalWidth, logicalHeight]);

  return (
    <canvas ref={canvasRef} className="particle-layer" aria-hidden="true" />
  );
}
