import type { CanvasPalette } from "./heat";

type Kind = "sort" | "kmeans" | "xor";
type Drop = { x: number; y: number; r: number };
type Spray = Drop & { vx: number; vy: number; age: number; life: number };
type Ctx = CanvasRenderingContext2D;

const tau = Math.PI * 2;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const tide = (phase: number) => (1 - Math.cos(phase)) / 2;
const ease = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

function sortDrops(clock: number, lesson: number, active: number) {
  const lift = lesson % 4;
  const insert =
    active * ease((lift - 0.3) / 1.55) * (1 - ease((lift - 2.8) / 1.1));
  const radii = [5.5, 9, 12.5, 7.4];
  return radii.map((r, i) => {
    const wave = tide(clock * 1.28 + (i < 2 ? 0.4 : 2.8));
    const drift = (i % 2 ? -1 : 1) * wave * 9;
    return {
      x:
        -39 +
        26 * i +
        drift * (1 - 0.65 * active) +
        (i === 3 ? -52 : i ? 26 : 0) * insert,
      y:
        10 -
        r +
        2.8 * Math.sin(clock * 1.25 + i * 1.1) -
        (i === 3 ? 27 * Math.sin(Math.PI * insert) : 0),
      r,
    };
  });
}

const samples = [
  [-46, 6],
  [-24, -17],
  [-12, 15],
  [20, 11],
  [44, -12],
];
const centers = [
  [-82 / 3, 4 / 3],
  [32, -0.5],
];
function clusterDrops(clock: number) {
  return samples.map(([x, y], i) => {
    const group = i < 3 ? 0 : 1;
    const [cx, cy] = centers[group];
    const pull =
      0.69 * tide(clock * (group ? 1.26 : 1.04) + group * 2.7 + i * 0.12);
    return {
      x: mix(x, cx, pull) + 2 * Math.sin(clock + i * 0.7),
      y: mix(y, cy, pull) + 2.2 * Math.sin(clock * 1.3 + i),
      r: 6 + (i % 3) * 0.8,
    };
  });
}

const networkWidths = [3, 5, 5, 2];
const networkLayers = networkWidths.map((width, layer) => {
  const start = networkWidths.slice(0, layer).reduce((sum, n) => sum + n, 0);
  return Array.from({ length: width }, (_, row) => start + row);
});
const neurons = networkWidths.flatMap((width, layer) =>
  Array.from({ length: width }, (_, row) => ({
    layer,
    row,
    x: -54 + layer * 36,
    y: (row - (width - 1) / 2) * (width === 5 ? 15.5 : 19),
    r: layer === 3 ? 4.6 : 4,
  })),
);

function networkDrops(clock: number, active: number) {
  return neurons.map(({ x, y, r, row, layer }) => {
    // One pair in each hidden layer briefly touches between forward passes.
    const pairStart = layer === 1 ? 0 : 2;
    const pairDirection =
      row === pairStart ? 1 : row === pairStart + 1 ? -1 : 0;
    const squeeze =
      layer === 1 || layer === 2
        ? 4.4 *
          ease(clock) *
          tide(clock * 1.2 + layer * 2.5) ** 4 *
          pairDirection *
          (1 - active)
        : 0;
    return {
      x: x + 1.1 * Math.sin(clock + layer),
      y: y + squeeze + Math.sin(clock - layer) * 1.15,
      r,
    };
  });
}

function drawConnections(
  c: Ctx,
  drops: Drop[],
  lesson: number,
  active: number,
  palette: CanvasPalette,
) {
  const phase = (lesson % 3) / 0.82;
  for (let layer = 0; layer < networkLayers.length - 1; layer++) {
    const drawBand = (
      start: number,
      end: number,
      color: string,
      width: number,
    ) => {
      c.beginPath();
      for (const source of networkLayers[layer]) {
        for (const target of networkLayers[layer + 1]) {
          const a = drops[source],
            b = drops[target];
          c.moveTo(mix(a.x, b.x, start), mix(a.y, b.y, start));
          c.lineTo(mix(a.x, b.x, end), mix(a.y, b.y, end));
        }
      }
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };
    drawBand(0, 1, palette.edge, 0.72);
    const head = phase - layer;
    if (active > 0.01 && head > 0 && head < 1.24)
      drawBand(Math.max(0, head - 0.24), Math.min(1, head), palette.ink, 1.1);
  }
}

function stroke(c: Ctx, a: Drop, b: Drop, color: string, width: number) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.lineTo(b.x, b.y);
  c.stroke();
}

// A pair shares two tangent Bézier curves while it is within reach of surface tension.
// The neck narrows on separation and disappears before the silhouettes pull apart.
function neck(c: Ctx, a: Drop, b: Drop, d: number) {
  const reach = a.r + b.r + Math.min(a.r, b.r) * 0.85;
  if (d >= reach || d <= Math.abs(a.r - b.r) + 0.05) return;
  const t = ease((reach - d) / (reach - a.r - b.r + Math.min(a.r, b.r) * 0.4));
  const contactAngle = (r: number, other: number) =>
    Math.acos(
      Math.min(1, Math.max(-1, (d * d + r * r - other * other) / (2 * d * r))),
    );
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const spreadA = mix(contactAngle(a.r, b.r), 1.3, 0.68 * t);
  const spreadB = mix(contactAngle(b.r, a.r), 1.3, 0.68 * t);
  // All four attachment points lie on the circle contours.
  const anchor = (drop: Drop, theta: number) => ({
    x: drop.x + drop.r * Math.cos(theta),
    y: drop.y + drop.r * Math.sin(theta),
  });
  const a1 = angle + spreadA,
    a2 = angle - spreadA,
    b1 = angle + Math.PI - spreadB,
    b2 = angle + Math.PI + spreadB;
  const p = anchor(a, a1),
    q = anchor(b, b1),
    s = anchor(b, b2),
    u = anchor(a, a2);
  const h = Math.hypot(q.x - p.x, q.y - p.y) * 0.42 * t;
  c.beginPath();
  c.moveTo(p.x, p.y);
  c.bezierCurveTo(
    p.x + h * Math.sin(a1),
    p.y - h * Math.cos(a1),
    q.x - h * Math.sin(b1),
    q.y + h * Math.cos(b1),
    q.x,
    q.y,
  );
  c.lineTo(s.x, s.y);
  c.bezierCurveTo(
    s.x + h * Math.sin(b2),
    s.y - h * Math.cos(b2),
    u.x - h * Math.sin(a2),
    u.y + h * Math.cos(a2),
    u.x,
    u.y,
  );
  c.closePath();
  c.fill();
}

export function createLiquidGlyph(kind: Kind) {
  const stop = { sort: 0, kmeans: 3, xor: 4 }[kind];
  const contacts = new Set<number>();
  let spray: Spray[] = [];
  let initialized = false;
  let impacts = 0;
  return (
    c: Ctx,
    clock: number,
    lesson: number,
    active: number,
    dt: number,
    motion: boolean,
    palette: CanvasPalette,
  ) => {
    const drops =
      kind === "sort"
        ? sortDrops(clock, lesson, active)
        : kind === "kmeans"
          ? clusterDrops(clock)
          : networkDrops(clock, active);
    if (kind === "xor") {
      drawConnections(c, drops, lesson, active, palette);
    } else if (kind === "kmeans" && active > 0.01) {
      centers.forEach(([x, y], group) => {
        const members = drops.slice(group ? 3 : 0, group ? 5 : 3);
        const update =
          ease(((lesson % 3.6) - 0.45) / 1.2) *
          (1 - ease(((lesson % 3.6) - 2.9) / 0.7));
        const center = {
          x: mix(
            x + (group ? 12 : -12),
            members.reduce((s, p) => s + p.x, 0) / members.length,
            update,
          ),
          y: mix(
            y - 15,
            members.reduce((s, p) => s + p.y, 0) / members.length,
            update,
          ),
          r: 4,
        };
        c.globalAlpha = active;
        for (const p of members) stroke(c, p, center, palette.edge, 0.8);
        c.beginPath();
        c.arc(center.x, center.y, 4, 0, tau);
        c.strokeStyle = palette.ink;
        c.lineWidth = 1;
        c.stroke();
        c.globalAlpha = 1;
      });
    }
    c.fillStyle = palette.heat[stop];
    if (!motion) {
      spray = [];
      contacts.clear();
      initialized = false;
    }
    for (let i = 0; i < drops.length; i++) {
      const a = drops[i];
      for (let j = i + 1; j < drops.length; j++) {
        const b = drops[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy),
          sum = a.r + b.r,
          key = i * drops.length + j;
        neck(c, a, b, d);
        if (d > sum + 2) contacts.delete(key);
        if (d > sum || contacts.has(key)) continue;
        contacts.add(key);
        if (!initialized || !motion) continue;
        impacts++;
        const normal = Math.atan2(dy, dx);
        for (let n = 0; n < 5; n++) {
          const angle =
            normal +
            ((n % 2 ? -1 : 1) * Math.PI) / 2 +
            Math.sin(impacts * 2.4 + n * 1.9) * 0.72;
          const speed = 18 + ((n * 17 + impacts * 7) % 27);
          spray.push({
            x: mix(a.x, b.x, a.r / sum),
            y: mix(a.y, b.y, a.r / sum),
            r: 1.1 + 0.29 * (n % 3),
            vx: speed * Math.cos(angle),
            vy: speed * Math.sin(angle) - 11,
            age: 0,
            life: 0.46 + n * 0.057,
          });
        }
      }
    }
    initialized = motion;
    for (const p of drops) {
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, tau);
      c.fill();
    }
    spray = spray.filter((s) => s.age < s.life);
    for (const s of spray) {
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 50 * dt;
      const size = s.r * Math.max(0, 1 - (s.age / s.life) ** 2);
      c.beginPath();
      c.ellipse(
        s.x,
        s.y,
        size * 1.48,
        size * 0.88,
        Math.atan2(s.vy, s.vx),
        0,
        tau,
      );
      c.fill();
    }
  };
}
