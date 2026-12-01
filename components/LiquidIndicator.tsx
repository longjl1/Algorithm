import { type CSSProperties, useId } from "react";

// A closed spline keeps the shallow lobes tangent as the silhouette turns.
function liquidContour() {
  const count = 16;
  const points = Array.from({ length: count }, (_, i) => {
    const a = (i * Math.PI * 2) / count;
    const r = 13.4 + 1.15 * Math.sin(3 * a) + 0.65 * Math.cos(5 * a + 0.6);
    return { x: r * Math.cos(a), y: r * Math.sin(a) };
  });
  const number = (n: number) => n.toFixed(2);
  let path = `M ${number(points[0].x)} ${number(points[0].y)}`;
  for (let i = 0; i < count; i++) {
    const prev = points[(i + count - 1) % count];
    const start = points[i];
    const end = points[(i + 1) % count];
    const next = points[(i + 2) % count];
    path += ` C ${number(start.x + (end.x - prev.x) / 6)} ${number(start.y + (end.y - prev.y) / 6)}, ${number(end.x - (next.x - start.x) / 6)} ${number(end.y - (next.y - start.y) / 6)}, ${number(end.x)} ${number(end.y)}`;
  }
  return path + " Z";
}

const contour = liquidContour();

export default function LiquidIndicator() {
  const id = useId();
  return (
    <svg className="appearance-liquid" aria-hidden="true" focusable="false">
      <defs>
        <filter
          id={id}
          filterUnits="userSpaceOnUse"
          x="-6"
          y="0"
          width="124"
          height="44"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 16 -7"
            result="body"
          />
          <feMorphology in="body" operator="dilate" radius="1" />
          <feOffset dx="0.4" dy="0.6" result="lip" />
          <feFlood floodColor="var(--liquid-edge)" />
          <feComposite in2="lip" operator="in" result="rim" />
          <feFlood floodColor="var(--primary)" />
          <feComposite in2="body" operator="in" />
          <feComposite in2="rim" operator="over" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        {/* A tapered junction at either end keeps the filament joined during long moves. */}
        <rect className="liquid-filament" y="20.2" height="3.6" rx="1.8" />
        {[0, 1, 2].map((stop) => (
          <g
            className="liquid-residue"
            key={stop}
            style={{ "--stop": stop } as CSSProperties}
          >
            <circle r="3.1" />
          </g>
        ))}
        <g className="liquid-tail">
          <circle cy="22" r="7.2" />
        </g>
        <g className="liquid-neck">
          <circle cy="22" r="4.4" />
        </g>
        <g className="liquid-tip">
          <g transform="translate(0 22)">
            <path className="liquid-wrap" d={contour} />
          </g>
        </g>
        <g className="liquid-head">
          <g transform="translate(0 22)">
            <path className="liquid-contour" d={contour} />
          </g>
        </g>
      </g>
    </svg>
  );
}
