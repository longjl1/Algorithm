import { heat } from "@/app/heat";

type Point = { x: number; y: number; group: number };
export type KState = {
  points: Point[];
  centers: Point[];
  phase: "assign" | "center";
  step: number;
};
export const groupStops = [0, 4, 2, 6];
export const palette = groupStops.map((i) => heat[i]);
export const initialPoints: Point[] = [
  { x: 88, y: 78, group: 0 },
  { x: 135, y: 112, group: 0 },
  { x: 78, y: 158, group: 0 },
  { x: 155, y: 177, group: 0 },
  { x: 279, y: 70, group: 1 },
  { x: 327, y: 110, group: 1 },
  { x: 266, y: 150, group: 1 },
  { x: 344, y: 177, group: 1 },
  { x: 194, y: 244, group: 2 },
  { x: 242, y: 278, group: 2 },
  { x: 164, y: 304, group: 2 },
  { x: 298, y: 312, group: 2 },
  { x: 365, y: 275, group: 2 },
  { x: 112, y: 252, group: 2 },
].map((point) => ({ ...point, group: -1 }));
export const centerSeeds: Point[] = [
  { x: 92, y: 95, group: 0 },
  { x: 318, y: 99, group: 1 },
  { x: 230, y: 285, group: 2 },
  { x: 346, y: 262, group: 3 },
];

export function advanceK(prev: KState): KState {
  if (prev.phase === "assign") {
    const points = prev.points.map((p) => {
      let group = 0,
        best = Infinity;
      prev.centers.forEach((c, i) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < best) {
          best = d;
          group = i;
        }
      });
      return { ...p, group };
    });
    return {
      ...prev,
      points,
      phase: "center",
      step: prev.step + 1,
    };
  }
  const centers = prev.centers.map((c, group) => {
    const members = prev.points.filter((p) => p.group === group);
    return members.length
      ? {
          x: members.reduce((s, p) => s + p.x, 0) / members.length,
          y: members.reduce((s, p) => s + p.y, 0) / members.length,
          group,
        }
      : c;
  });
  return {
    ...prev,
    centers,
    phase: "assign",
    step: prev.step + 1,
  };
}
