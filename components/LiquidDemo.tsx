"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

type Shape = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  element: Element;
  state: string;
  color: string;
  delay: number;
};
type Ripple = {
  group: SVGGElement;
  body: SVGEllipseElement;
  tail: SVGEllipseElement;
  shape: Shape;
  born: number;
  touched: number;
  dx: number;
  dy: number;
  leaving: boolean;
};
const ns = "http://www.w3.org/2000/svg";
const smooth = (t: number) => t * t * (3 - 2 * t);

function measure(element: Element, origin: DOMRect) {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left - origin.left + rect.width / 2,
    y: rect.top - origin.top + rect.height / 2,
    rx: rect.width / 2,
    ry: rect.height / 2,
  };
}

function ellipse(
  el: SVGEllipseElement,
  x: number,
  y: number,
  rx: number,
  ry: number,
) {
  el.setAttribute("cx", String(x));
  el.setAttribute("cy", String(y));
  el.setAttribute("rx", String(rx));
  el.setAttribute("ry", String(ry));
}

// Paint only the moving contours on a shared underlay. Labels, graph edges and hit targets stay native.
export default function LiquidDemo({
  frame,
  children,
  className = "",
}: {
  frame: unknown;
  children: ReactNode;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGGElement>(null);
  const refresh = useRef<() => void>(() => {});
  const id = useId();

  useLayoutEffect(() => {
    const container = host.current!;
    const ink = layer.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const ripples = new Map<string, Ripple>();
    let previous = new Map<string, Shape>();
    let raf = 0;

    function clear() {
      cancelAnimationFrame(raf);
      raf = 0;
      ripples.clear();
      ink.replaceChildren();
    }

    function disturb(
      key: string,
      shape: Shape,
      old: Shape | undefined,
      leaving = false,
    ) {
      const now = performance.now();
      let ripple = ripples.get(key);
      if (!ripple) {
        const group = document.createElementNS(ns, "g");
        const body = document.createElementNS(ns, "ellipse");
        const tail = document.createElementNS(ns, "ellipse");
        group.append(body, tail);
        ink.appendChild(group);
        ripple = {
          group,
          body,
          tail,
          shape,
          born: now,
          touched: now,
          dx: -0.85,
          dy: -0.52,
          leaving,
        };
        ripples.set(key, ripple);
      }
      const dx = (old?.x ?? shape.x) - shape.x;
      const dy = (old?.y ?? shape.y) - shape.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 0.4) {
        ripple.dx = dx / distance;
        ripple.dy = dy / distance;
      }
      if (ripple.leaving !== leaving || now - ripple.touched > 160)
        ripple.born = now;
      ripple.shape = shape;
      ripple.touched = now;
      ripple.leaving = leaving;
      ripple.group.setAttribute("fill", shape.color);
    }

    function draw(now: number) {
      raf = 0;
      const origin = container.getBoundingClientRect();
      // Sample Motion's in-flight nodes together before writing SVG geometry.
      const live = Array.from(ripples, ([key, r]) => ({
        key,
        r,
        box: r.leaving ? r.shape : measure(r.shape.element, origin),
      }));
      for (const { key, r, box } of live) {
        const delay = r.leaving ? 0 : r.shape.delay;
        if (now < r.touched + delay) continue;
        const age = Math.max(0, now - r.born - delay);
        const since = Math.max(0, now - r.touched - delay);
        const duration = r.leaving ? 250 : 440;
        if (since >= duration) {
          r.group.remove();
          ripples.delete(key);
          continue;
        }
        if (!r.leaving) {
          const dx = r.shape.x - box.x,
            dy = r.shape.y - box.y;
          const length = Math.hypot(dx, dy);
          if (length > 0.4) {
            r.dx = dx / length;
            r.dy = dy / length;
          }
        }
        Object.assign(r.shape, box);
        const release = 1 - smooth(Math.max(0, (since - 95) / (duration - 95)));
        const stretch = r.leaving
          ? 1 - release
          : smooth(Math.min(1, age / 120)) * release;
        const size = r.leaving ? 1 - smooth(since / duration) : 1;
        const { x, y, rx, ry } = box;
        ellipse(r.body, x, y, rx * size * (0.97 + 0.06 * stretch), ry * size);
        ellipse(
          r.tail,
          x + r.dx * rx * 1.34 * stretch,
          y + r.dy * ry * 1.34 * stretch,
          rx * 0.52 * size,
          ry * 0.52 * size,
        );
      }
      if (ripples.size) raf = requestAnimationFrame(draw);
    }

    function capture(animate: boolean) {
      const next = new Map<string, Shape>();
      const origin = container.getBoundingClientRect();
      for (const element of container.querySelectorAll<
        HTMLElement | SVGElement
      >("[data-liquid-node]")) {
        const key = element.dataset.liquidNode!;
        const style = getComputedStyle(element);
        const color =
          element.dataset.liquidFill ??
          (element instanceof SVGElement ? style.fill : style.backgroundColor);
        const shape = {
          ...measure(element, origin),
          element,
          state: element.dataset.liquidState ?? "",
          color,
          delay: Number(element.dataset.liquidDelay ?? 0),
        };
        next.set(key, shape);
        const old = previous.get(key);
        if (
          animate &&
          (!old ||
            old.state !== shape.state ||
            old.element !== element ||
            old.color !== color ||
            Math.hypot(old.x - shape.x, old.y - shape.y) > 1)
        )
          disturb(key, shape, old);
      }
      if (animate)
        for (const [key, old] of previous)
          if (!next.has(key)) disturb(key, old, old, true);
      previous = next;
      if (ripples.size && !raf) raf = requestAnimationFrame(draw);
    }

    const reset = () => {
      clear();
      capture(false);
    };
    refresh.current = () => capture(!reduced.matches && !document.hidden);
    reset();
    const theme = new MutationObserver(reset);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("resize", reset);
    reduced.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      clear();
      theme.disconnect();
      window.removeEventListener("resize", reset);
      reduced.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, []);
  useLayoutEffect(() => {
    refresh.current();
  }, [frame]);

  return (
    <div ref={host} className={`liquid-demo ${className}`}>
      <svg className="demo-ink" aria-hidden="true" focusable="false">
        <defs>
          <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="1.6" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 15 -6"
            />
          </filter>
        </defs>
        <g ref={layer} filter={`url(#${id})`} />
      </svg>
      {children}
    </div>
  );
}
