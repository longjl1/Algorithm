import { advanceK, centerSeeds, type KState, initialPoints } from "./kmeans";

export type XY = { x: number; y: number };
export type Sample = XY & { label: "A" | "B" };
export const neighbors: Sample[] = [
  { x: 1, y: 0, label: "A" },
  { x: 0, y: 2, label: "B" },
  { x: -2, y: 1, label: "A" },
  { x: 0, y: -3, label: "B" },
  { x: 3, y: 1, label: "B" },
];
export const observations: XY[] = [
  { x: -3, y: -2 },
  { x: -2, y: -0.5 },
  { x: 0, y: -1 },
  { x: 1, y: 1.5 },
  { x: 3, y: 2 },
];
export const classes: Sample[] = [
  { x: -3, y: 1, label: "A" },
  { x: -2, y: -2, label: "A" },
  { x: -2, y: 2, label: "A" },
  { x: -1, y: -1, label: "A" },
  { x: 1, y: 2, label: "B" },
  { x: 2, y: 0, label: "B" },
  { x: 3, y: 2, label: "B" },
  { x: 2, y: -2, label: "A" },
];
export const cloud: XY[] = [
  { x: -3, y: -2 },
  { x: -2.5, y: -1 },
  { x: -1, y: -1.5 },
  { x: 0, y: 0.5 },
  { x: 1, y: 0 },
  { x: 2, y: 2 },
  { x: 3, y: 1.5 },
];
export const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
export const mean = (v: number[]) => sum(v) / v.length;
export const center = (p: XY[]) => ({
  x: mean(p.map((a) => a.x)),
  y: mean(p.map((a) => a.y)),
});
export const distance2 = (a: XY, b: XY) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export function nearest(q: XY, k: number) {
  const ranked = neighbors
    .map((p, index) => ({ ...p, index, d: distance2(p, q) }))
    .sort((a, b) => a.d - b.d || a.index - b.index);
  const votesA = ranked.slice(0, k).filter((p) => p.label === "A").length;
  return { ranked, votesA, prediction: votesA > k / 2 ? "A" : "B" };
}
export function fitLine(data: XY[]) {
  const m = center(data);
  const w =
    sum(data.map((p) => (p.x - m.x) * (p.y - m.y))) /
    sum(data.map((p) => (p.x - m.x) ** 2));
  const b = m.y - w * m.x;
  const residuals = data.map((p) => p.y - (b + w * p.x));
  return { m, w, b, residuals, mse: mean(residuals.map((v) => v * v)) };
}
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
export function fitLogistic(rounds: number, q: XY, threshold: number) {
  let wx = 0,
    wy = 0,
    b = 0;
  for (let t = 0; t < rounds; t++) {
    const errors = classes.map(
      (p) => sigmoid(wx * p.x + wy * p.y + b) - Number(p.label === "B"),
    );
    wx -= 0.35 * mean(errors.map((v, i) => v * classes[i].x));
    wy -= 0.35 * mean(errors.map((v, i) => v * classes[i].y));
    b -= 0.35 * mean(errors);
  }
  const z = wx * q.x + wy * q.y + b,
    prob = sigmoid(z);
  return { wx, wy, b, z, prob, prediction: prob >= threshold ? "B" : "A" };
}
type Axis = "x" | "y";
export type TreeNode = {
  data: Sample[];
  prediction: string;
  impurity: number;
  split?: {
    axis: Axis;
    cut: number;
    score: number;
    left: TreeNode;
    right: TreeNode;
  };
};
function impurity(data: Sample[]) {
  const p = data.filter((s) => s.label === "B").length / data.length;
  return 2 * p * (1 - p);
}
export function grow(data: Sample[], depth = 0): TreeNode {
  const bCount = data.filter((s) => s.label === "B").length;
  const node: TreeNode = {
    data,
    prediction: bCount > data.length / 2 ? "B" : "A",
    impurity: impurity(data),
  };
  if (depth === 2 || node.impurity === 0) return node;
  let best = node.impurity;
  let choice:
    { axis: Axis; cut: number; left: Sample[]; right: Sample[] } | undefined;
  for (const axis of ["x", "y"] as const) {
    const values = Array.from(new Set(data.map((p) => p[axis]))).sort(
      (a, b) => a - b,
    );
    for (let j = 1; j < values.length; j++) {
      const cut = (values[j - 1] + values[j]) / 2;
      const left = data.filter((p) => p[axis] <= cut),
        right = data.filter((p) => p[axis] > cut);
      const score =
        (left.length * impurity(left) + right.length * impurity(right)) /
        data.length;
      if (score < best - 1e-12) {
        best = score;
        choice = { axis, cut, left, right };
      }
    }
  }
  if (choice)
    node.split = {
      axis: choice.axis,
      cut: choice.cut,
      score: best,
      left: grow(choice.left, depth + 1),
      right: grow(choice.right, depth + 1),
    };
  return node;
}
export const tree = grow(classes);
export function traceTree(q: XY) {
  const path = [tree];
  let node = tree;
  while (node.split) {
    node =
      q[node.split.axis] <= node.split.cut ? node.split.left : node.split.right;
    path.push(node);
  }
  return path;
}
export function clusterFrames(coords = initialPoints, k = 3) {
  let current: KState = {
    points: coords.map((p) => ({ ...p, group: -1 })),
    centers: centerSeeds.slice(0, k),
    phase: "assign",
    step: 0,
  };
  const frames = [current];
  while (true) {
    const next = advanceK(current);
    frames.push(next);
    if (
      next.phase === "center" &&
      next.points.every((p, i) => p.group === current.points[i].group)
    )
      break;
    current = next;
  }
  return frames;
}
export function principal(angle: number) {
  const m = center(cloud),
    delta = cloud.map((p) => ({ x: p.x - m.x, y: p.y - m.y }));
  const xx = sum(delta.map((p) => p.x * p.x)),
    yy = sum(delta.map((p) => p.y * p.y)),
    xy = sum(delta.map((p) => p.x * p.y));
  const optimum = (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI;
  const rad = (angle * Math.PI) / 180,
    u = { x: Math.cos(rad), y: Math.sin(rad) };
  const scores = delta.map((p) => p.x * u.x + p.y * u.y);
  const energy = sum(scores.map((t) => t * t));
  return {
    m,
    u,
    optimum,
    scores,
    projected: scores.map((t) => ({ x: m.x + t * u.x, y: m.y + t * u.y })),
    variance: energy / (cloud.length - 1),
    ratio: energy / (xx + yy),
  };
}
export const defaultAngle = principal(0).optimum;
