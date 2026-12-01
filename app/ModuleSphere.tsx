"use client";

import { useEffect, useRef } from "react";
import { readCanvasPalette } from "./heat";
import { createLiquidGlyph } from "./liquidGlyphs";
import { drawLearning, lessonDuration, type ModuleKind } from "./moduleGlyphs";

export default function ModuleSphere({
  kind,
  compact = false,
  english = false,
}: {
  kind: ModuleKind;
  compact?: boolean;
  english?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const control = canvas?.parentElement;
    const host = control?.closest<HTMLElement>(".mark") ?? control;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !control || !host || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let palette = readCanvasPalette(canvas);
    const liquid = kind === "bandit" ? null : createLiquidGlyph(kind);
    let clock = 0;
    let elapsed = 0,
      progress = 0,
      last = 0,
      raf = 0;
    let hovered = false,
      focused = false,
      playing = false,
      visible = true;
    function draw(now: number) {
      raf = 0;
      if (!visible || document.hidden) {
        last = 0;
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 0.06) : 1 / 60;
      last = now;
      if (playing && elapsed >= lessonDuration - 0.06) playing = false;
      const active = !reduced.matches && (playing || hovered || focused);
      progress +=
        ((active ? 1 : 0) - progress) * (1 - Math.exp(-dt * (active ? 9 : 12)));
      if (progress < 0.002 || reduced.matches) progress = 0;
      if (progress > 0.998) progress = 1;
      if (active) elapsed += dt;
      ctx!.clearRect(-70, -45, 140, 90);
      if (liquid) {
        clock = reduced.matches ? 0 : clock + dt;
        liquid(ctx!, clock, elapsed, progress, dt, !reduced.matches, palette);
      } else {
        drawLearning(ctx!, elapsed, progress, compact, english, palette);
      }
      if (!active && !progress) elapsed = 0;
      if (active || progress || (liquid && !reduced.matches))
        raf = requestAnimationFrame(draw);
      else {
        last = 0;
        elapsed = 0;
      }
    }
    const refresh = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      const scale = Math.min(canvas.width / 140, canvas.height / 90);
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      refresh();
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovered = true;
      refresh();
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovered = false;
      playing = false;
      refresh();
    };
    const preview = () => {
      elapsed = 0;
      playing = true;
      refresh();
    };
    const focus = () => {
      focused = control.matches(":focus-visible");
      refresh();
    };
    const blur = () => {
      focused = false;
      playing = false;
      refresh();
    };
    const resizeObserver = new ResizeObserver(resize);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    const themeObserver = new MutationObserver(() => {
      palette = readCanvasPalette(canvas);
      refresh();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    resizeObserver.observe(canvas);
    observer.observe(canvas);
    resize();
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    if (!compact) control.addEventListener("click", preview);
    control.addEventListener("focus", focus);
    control.addEventListener("blur", blur);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      control.removeEventListener("click", preview);
      control.removeEventListener("focus", focus);
      control.removeEventListener("blur", blur);
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [kind, compact, english]);
  return (
    <canvas
      className={compact ? "module-sphere compact" : "module-sphere"}
      ref={ref}
      aria-hidden="true"
    />
  );
}
