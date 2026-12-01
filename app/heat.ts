// Use the same seven color stops in HTML, SVG and the canvas glyphs.
export const heat = Array.from({ length: 7 }, (_, n) => `var(--heat-${n})`);
export const heatInk = heat.map((_, n) =>
  n < 3 ? "var(--cool-ink)" : "var(--warm-ink)",
);

export function readCanvasPalette(canvas: HTMLCanvasElement) {
  const style = getComputedStyle(canvas);
  const color = (name: string) => style.getPropertyValue(name).trim();
  return {
    heat: heat.map((_, n) => color(`--heat-${n}`)),
    ink: color("--ink"),
    paper: color("--background"),
    edge: color("--edge"),
    reward: color("--reward"),
  };
}
export type CanvasPalette = ReturnType<typeof readCanvasPalette>;
