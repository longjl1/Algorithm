"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export type Transfer = {
  from: string;
  to: string;
  // A carried value leaves its old slot. Its label travels on the leading drop.
  carry?: boolean;
  previous?: boolean;
  bend?: number;
  delay?: number;
  duration?: number;
  color?: string;
};

type NodeBox = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  element: HTMLElement | SVGElement;
};

function positions(container: HTMLElement) {
  const origin = container.getBoundingClientRect();
  const result = new Map<string, NodeBox>();
  for (const element of container.querySelectorAll<HTMLElement | SVGElement>(
    "[data-liquid-node]",
  )) {
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    result.set(element.dataset.liquidNode!, {
      x: rect.left - origin.left + rect.width / 2,
      y: rect.top - origin.top + rect.height / 2,
      rx: rect.width / 2,
      ry: rect.height / 2,
      element,
    });
  }
  return result;
}

const ns = "http://www.w3.org/2000/svg";
function svg<K extends keyof SVGElementTagNameMap>(tag: K) {
  return document.createElementNS(ns, tag);
}
function ease(t: number) {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

// The front reaches the receiving node first. The rear stays pinned, then catches
// up while the contact patch widens and relaxes back to the receiving contour.
function droplet(
  layer: SVGGElement,
  link: Transfer,
  source: NodeBox,
  target: NodeBox,
) {
  const { element } = target;
  const style = getComputedStyle(element);
  const color =
    link.color ??
    element.dataset.liquidFill ??
    (element instanceof SVGElement ? style.fill : style.backgroundColor);
  const group = svg("g"),
    shape = svg("g"),
    neck = svg("path"),
    tail = svg("ellipse"),
    head = svg("ellipse");
  group.dataset.from = link.from;
  group.dataset.to = link.to;
  shape.setAttribute("fill", color);
  shape.append(neck, tail, head);
  // Static graph vertices stay attached to their edges while the receiving rim yields.
  const rim = link.carry ? null : svg("ellipse");
  if (rim) {
    rim.setAttribute("cx", String(target.x));
    rim.setAttribute("cy", String(target.y));
    rim.setAttribute(
      "fill",
      element.dataset.liquidFill ??
        (element instanceof SVGElement ? style.fill : style.backgroundColor),
    );
    group.append(rim);
  }
  group.append(shape);
  const label = link.carry ? svg("text") : null;
  if (label) {
    label.textContent = element.textContent;
    label.setAttribute("fill", style.color);
    label.style.font = style.font;
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("dominant-baseline", "central");
    group.append(label);
    element.dataset.liquidArriving = "";
  }
  layer.append(group);
  const dx = target.x - source.x,
    dy = target.y - source.y;
  const len = Math.hypot(dx, dy);
  const bend = link.bend ?? 0;
  const startR = Math.min(source.rx, source.ry);
  const endR = Math.min(target.rx, target.ry);
  function point(t: number) {
    const arc = 4 * t * (1 - t) * bend;
    return [
      source.x + dx * t - (dy / len) * arc,
      source.y + dy * t + (dx / len) * arc,
    ];
  }
  function draw(t: number) {
    const lead = ease(t / 0.64);
    const rear = ease((t - 0.27) / 0.67);
    const [hx, hy] = point(lead),
      [tx, ty] = point(rear);
    const length = Math.hypot(hx - tx, hy - ty);
    const angle =
      length > 0.01 ? Math.atan2(hy - ty, hx - tx) : Math.atan2(dy, dx);
    const stretch = Math.sin(Math.PI * lead);
    const contact = Math.sin(Math.PI * ease((t - 0.57) / 0.43));
    const size = link.carry ? 1 : 0.56;
    const front = endR * (link.carry ? 1 : ease(t / 0.13)) * size;
    const back = startR * (1 - ease((t - 0.12) / 0.82)) * size;
    const rx = front * (1 + 0.38 * stretch - 0.12 * contact);
    const ry = front * (1 - 0.22 * stretch + 0.15 * contact);
    shape.setAttribute(
      "transform",
      `translate(${tx} ${ty}) rotate(${(angle * 180) / Math.PI})`,
    );
    // Attach both sides of the neck tangentially at 30 degrees on each lobe.
    // At short distances the ellipses already overlap and form the contact patch.
    const x0 = back * 0.5,
      x1 = length - rx * 0.5;
    const a = (back * Math.sqrt(3)) / 2,
      b = (ry * Math.sqrt(3)) / 2;
    const mid = (x0 + x1) / 2,
      reach = (x1 - x0) * 0.22;
    const waist = Math.min(a, b) * 0.18;
    const tangentA = Math.min(reach, (a - waist) * Math.sqrt(3));
    const slopeB = ry / (Math.max(rx, 0.01) * Math.sqrt(3));
    const tangentB = Math.min(reach, (b - waist) / Math.max(0.01, slopeB));
    const top = a - tangentA / Math.sqrt(3),
      tip = b - tangentB * slopeB;
    neck.setAttribute(
      "d",
      x1 <= x0
        ? ""
        : [
            `M${x0} ${-a} C${x0 + tangentA} ${-top} ${mid - reach} ${-waist} ${mid} ${-waist}`,
            `S${x1 - tangentB} ${-tip} ${x1} ${-b} L${x1} ${b}`,
            `C${x1 - tangentB} ${tip} ${mid + reach} ${waist} ${mid} ${waist}`,
            `S${x0 + tangentA} ${top} ${x0} ${a}Z`,
          ].join(" "),
    );
    tail.setAttribute("rx", String(back));
    tail.setAttribute("ry", String(back));
    head.setAttribute("cx", String(length));
    head.setAttribute("rx", String(rx));
    head.setAttribute("ry", String(ry));
    if (rim) {
      rim.setAttribute("rx", String(target.rx * (1 + 0.15 * contact)));
      rim.setAttribute("ry", String(target.ry * (1 + 0.1 * contact)));
    }
    if (label) {
      label.setAttribute("x", String(hx));
      label.setAttribute("y", String(hy));
    }
  }
  draw(0);
  if (link.delay) group.setAttribute("visibility", "hidden");
  return {
    draw(t: number) {
      if (link.delay) group.removeAttribute("visibility");
      draw(t);
    },
    remove() {
      group.remove();
      if (label) delete element.dataset.liquidArriving;
    },
    delay: link.delay ?? 0,
    duration: link.duration ?? 790,
  };
}

export default function LiquidDemo({
  frame,
  step,
  transfers,
  children,
  className = "",
}: {
  frame: unknown;
  step: number;
  transfers: Transfer[];
  children: ReactNode;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGGElement>(null);
  const snapshot = useRef<{
    frame: unknown;
    step: number;
    nodes: ReturnType<typeof positions>;
  } | null>(null);
  const stop = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const media = matchMedia(
      "(prefers-reduced-motion: reduce), (forced-colors: active)",
    );
    function reset() {
      stop.current();
      if (snapshot.current && host.current)
        snapshot.current.nodes = positions(host.current);
    }
    const theme = new MutationObserver(reset);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("resize", reset);
    media.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      stop.current();
      snapshot.current = null;
      theme.disconnect();
      window.removeEventListener("resize", reset);
      media.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, []);

  useLayoutEffect(() => {
    const prev = snapshot.current;
    if (prev && prev.frame === frame && prev.step === step) return;
    stop.current();
    const nodes = positions(host.current!);
    snapshot.current = { frame, step, nodes };
    // A seek or reset selects a snapshot. Only a consecutive forward action is replayed.
    if (
      !prev ||
      step !== prev.step + 1 ||
      !transfers.length ||
      document.hidden ||
      matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)")
        .matches
    )
      return;

    const active = new Set<ReturnType<typeof droplet>>();
    for (const link of transfers) {
      const from = (link.previous ? prev.nodes : nodes).get(link.from);
      const to = nodes.get(link.to);
      if (from && to && Math.hypot(from.x - to.x, from.y - to.y) > 2)
        active.add(droplet(layer.current!, link, from, to));
    }
    if (!active.size) return;
    const start = performance.now();
    let raf = 0;
    function tick(now: number) {
      for (const drop of active) {
        const t = (now - start - drop.delay) / drop.duration;
        if (t >= 1) {
          drop.remove();
          active.delete(drop);
        } else if (t >= 0) drop.draw(t);
      }
      if (active.size) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    stop.current = () => {
      cancelAnimationFrame(raf);
      for (const drop of active) drop.remove();
      active.clear();
    };
  }, [frame, step, transfers]);

  return (
    <div ref={host} className={`liquid-demo ${className}`}>
      <svg className="demo-ink" aria-hidden="true" focusable="false">
        <g ref={layer} />
      </svg>
      {children}
    </div>
  );
}
