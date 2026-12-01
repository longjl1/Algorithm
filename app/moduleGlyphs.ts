import type { CanvasPalette } from "./heat";

export type ModuleKind = "sort" | "kmeans" | "xor" | "bandit";

type Ctx = CanvasRenderingContext2D;
type Point = readonly [number, number];
const tau = 2 * Math.PI;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * (3 - 2 * u);
};

function dot(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}

function line(c: Ctx, a: Point, b: Point, color: string, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  c.stroke();
}

function roundBox(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

function robot(
  c: Ctx,
  x: number,
  y: number,
  size: number,
  gaze: number,
  palette: CanvasPalette,
) {
  const { ink, paper } = palette;
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  line(c, [0, -14], [0, -20], ink, 2.4);
  dot(c, 0, -22, 2.8, ink);
  roundBox(c, -20, -5, 4, 10, 2, ink);
  roundBox(c, 16, -5, 4, 10, 2, ink);
  roundBox(c, -16, -13.5, 32, 26, 7.5, ink);
  roundBox(c, -10, 15, 20, 4.5, 2.2, ink);
  roundBox(c, -8 + gaze, -5, 4, 7, 2, paper);
  roundBox(c, 4 + gaze, -5, 4, 7, 2, paper);
  c.restore();
}

// Two exploratory pulls update sample-average action values. The third pull
// exploits those values, so the reward determines which arm the agent repeats.
const rewards = [0, 1];
const values = [0, 0],
  visits = [0, 0];
const attempts = Array.from({ length: 3 }, (_, i) => {
  const arm = i < 2 ? i : Number(values[1] > values[0]);
  values[arm] += (rewards[arm] - values[arm]) / ++visits[arm];
  return { arm, reward: rewards[arm] };
});
export const lessonDuration = 6;
export function drawLearning(
  c: Ctx,
  time: number,
  active: number,
  compact: boolean,
  en: boolean,
  palette: CanvasPalette,
) {
  const { ink, edge } = palette;
  const total = time % lessonDuration;
  const trial = Math.floor(total / 2),
    phase = total % 2;
  const { arm, reward } = attempts[trial];
  const side = arm ? 1 : -1;
  const outward =
    smooth((phase - 0.12) / 0.58) * (1 - smooth((phase - 1.35) / 0.57));
  const x = side * 28 * outward * active;
  const y = -2 - 5 * outward * active;
  if (active > 0.001) {
    for (const sign of [-1, 1]) {
      const chosen = sign === side;
      c.globalAlpha = active;
      line(c, [sign * 10, -5], [sign * 51, -5], edge, 0.8);
      if (chosen)
        line(
          c,
          [sign * 10, -5],
          [sign * (10 + 41 * outward), -5],
          ink,
          trial === 2 ? 1.7 : 1.1,
        );
      c.globalAlpha = active;
      const lit = chosen && phase >= 0.7 && phase < 1.7;
      c.strokeStyle = lit && reward ? palette.reward : edge;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(sign * 56, -5, 5, 0, tau);
      c.stroke();
      if (lit) dot(c, sign * 56, -5, 2.6, reward ? palette.reward : edge);
    }
    if (!compact) {
      c.globalAlpha = active;
      const feedback = phase >= 0.72;
      const labels = en
        ? ["Try A", "Try B", "Choose B again"]
        : ["尝试 A", "尝试 B", "再次选择 B"];
      const message =
        labels[trial] + (feedback ? (reward ? "  +1" : "  0") : "");
      c.font = "500 11px system-ui, sans-serif";
      c.textAlign = "center";
      c.fillStyle = ink;
      c.fillText(message, 0, 35);
    }
  }
  c.globalAlpha = 1;
  robot(c, x, y, 1.05 - 0.42 * active, side * active, palette);
}
