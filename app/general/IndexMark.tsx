"use client";
import { type CSSProperties, useEffect, useId, useRef } from "react";
import { heat } from "../heat";

// Each strand samples the same traveling wave a little later than the one in front.
const waveDuration = 5.4;
const waveColumns = 21;
const strands = [
  { lag: 0.16, radius: 1.3, opacity: 0.36, y: 44 },
  { lag: 0.08, radius: 1.85, opacity: 0.65, y: 48 },
  { lag: 0, radius: 2.65, opacity: 1, y: 52 },
];

export default function IndexMark() {
  const gradient = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => attachWaveInteraction(svgRef.current!), []);
  return (
    <svg
      ref={svgRef}
      className="index-mark"
      viewBox="0 0 180 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradient}
          gradientUnits="userSpaceOnUse"
          x1="6"
          x2="174"
        >
          {heat.map((color, n) => (
            <stop
              key={color}
              offset={n / (heat.length - 1)}
              stopColor={color}
            />
          ))}
        </linearGradient>
      </defs>
      <g
        fill={`url(#${gradient})`}
        style={{ "--wave-period": `${waveDuration}s` } as CSSProperties}
      >
        {strands.map(({ lag, radius, opacity, y }) => (
          <g key={lag} opacity={opacity}>
            {Array.from({ length: waveColumns }, (_, column) => {
              const x = column / (waveColumns - 1);
              const amplitude = 9 + 15 * Math.sin(Math.PI * x);
              const phase = 2 - 1.2 * x - lag;
              const offset = -amplitude * Math.cos(2 * Math.PI * phase);
              return (
                <g
                  className="wave-sample"
                  key={column}
                  transform={`translate(0 ${offset.toFixed(3)})`}
                  style={
                    {
                      "--wave-amplitude": `${amplitude.toFixed(3)}px`,
                      animationDelay: `${(-phase * waveDuration).toFixed(3)}s`,
                    } as CSSProperties
                  }
                >
                  <circle
                    className="wave-dot"
                    cx={6 + x * 168}
                    cy={y}
                    r={radius}
                  />
                </g>
              );
            })}
          </g>
        ))}
      </g>
    </svg>
  );
}

// Keep the interaction in SVG coordinates so its reach scales with the mark.
function attachWaveInteraction(svg: SVGSVGElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const dots = Array.from(svg.querySelectorAll<SVGCircleElement>(".wave-dot"));
  const animations = new Set<Animation>();
  let contact: { x: number; y: number; time: number } | undefined;

  function animate(
    element: SVGElement,
    frames: Keyframe[],
    duration: number,
    cleanup?: () => void,
  ) {
    const animation = element.animate(frames, {
      duration,
      easing: "ease-in-out",
    });
    animations.add(animation);
    const done = () => {
      animations.delete(animation);
      cleanup?.();
    };
    animation.onfinish = done;
    animation.oncancel = done;
  }

  function interact(event: PointerEvent) {
    if (reduced.matches || !event.isPrimary) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    const now = performance.now();
    if (
      contact &&
      (now - contact.time < 130 ||
        Math.hypot(pointer.x - contact.x, pointer.y - contact.y) < 9)
    )
      return;

    let source: SVGCircleElement | undefined;
    let nearest = 15;
    const neighbors: {
      dot: SVGCircleElement;
      dx: number;
      dy: number;
      distance: number;
    }[] = [];
    for (const dot of dots) {
      const dx = dot.cx.baseVal.value - pointer.x;
      if (Math.abs(dx) > 23) continue;
      const bounds = dot.getBoundingClientRect();
      const dy = (bounds.top + bounds.height / 2 - event.clientY) / matrix.d;
      const distance = Math.hypot(dx, dy);
      if (distance < nearest) {
        nearest = distance;
        source = dot;
      }
      if (distance < 23) neighbors.push({ dot, dx, dy, distance });
    }
    if (!source) return;
    const heading = contact
      ? Math.atan2(pointer.y - contact.y, pointer.x - contact.x)
      : -Math.PI / 2;
    contact = { x: pointer.x, y: pointer.y, time: now };

    for (const { dot, dx, dy, distance } of neighbors) {
      if (dot.getAnimations().length) continue;
      const angle = distance > 0.5 ? Math.atan2(dy, dx) : heading;
      const push = 6 * (1 - distance / 23);
      animate(
        dot,
        [
          { transform: "translate(0, 0)" },
          {
            offset: 0.32,
            transform: `translate(${push * Math.cos(angle)}px, ${push * Math.sin(angle)}px)`,
          },
          { transform: "translate(0, 0)" },
        ],
        400,
      );
    }

    // The droplets share the struck dot's moving reference frame, including on their return.
    const x = source.cx.baseVal.value;
    const y = source.cy.baseVal.value;
    for (let n = 0; n < 6; n++) {
      const drop = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle",
      );
      drop.setAttribute("cx", String(x));
      drop.setAttribute("cy", String(y));
      drop.setAttribute("r", String(1 + (n % 3) * 0.3));
      drop.setAttribute("pointer-events", "none");
      source.parentElement!.appendChild(drop);
      const angle = heading + (n * Math.PI) / 3;
      const reach = 11 + (n % 3) * 3;
      const dx = Math.cos(angle) * reach + 5 * Math.cos(heading);
      const dy = Math.sin(angle) * reach - 4;
      animate(
        drop,
        [
          { opacity: 0, transform: "translate(0, 0)" },
          {
            offset: 0.35,
            opacity: 0.9,
            transform: `translate(${dx}px, ${dy}px)`,
          },
          {
            offset: 0.62,
            opacity: 0.65,
            transform: `translate(${dx * 1.08}px, ${dy + 3}px)`,
          },
          { opacity: 0, transform: "translate(0, 0)" },
        ],
        460 + n * 18,
        () => drop.remove(),
      );
    }
  }

  function leave() {
    contact = undefined;
  }
  function reset() {
    leave();
    for (const animation of animations) animation.cancel();
  }
  svg.addEventListener("pointermove", interact);
  svg.addEventListener("pointerdown", interact);
  svg.addEventListener("pointerleave", leave);
  reduced.addEventListener("change", reset);
  return () => {
    reset();
    svg.removeEventListener("pointermove", interact);
    svg.removeEventListener("pointerdown", interact);
    svg.removeEventListener("pointerleave", leave);
    reduced.removeEventListener("change", reset);
  };
}
