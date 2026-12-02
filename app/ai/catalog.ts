import generated from "./generated/catalog.json";
import { experiments, type Pair } from "@/lib/machine-learning/catalog";
import type { Reading } from "./Reader";
export const modules = {
  "machine-learning": ["机器学习", "Machine Learning"],
  "deep-learning": ["深度学习", "Deep Learning"],
  "reinforcement-learning": ["强化学习", "Reinforcement Learning"],
} as const;
export type ModuleId = keyof typeof modules;
export type Entry = Reading & {
  module: ModuleId;
  options: Pair[];
  reading: string;
  sourceUrl?: string;
};
export const additions = generated as unknown as Entry[];
export function directory(id: ModuleId): Reading[] {
  const list = additions.filter((e) => e.module === id);
  return id === "machine-learning" ? [...experiments, ...list] : list;
}
export const sourceLinks = {
  ISLP: {
    url: "https://www.statlearning.com/",
    label: "James et al., An Introduction to Statistical Learning",
  },
  D2L: {
    url: "https://d2l.ai/",
    label: "Zhang et al., Dive into Deep Learning",
  },
  SB: {
    url: "https://incompleteideas.net/book/the-book-2nd.html",
    label: "Sutton & Barto, Reinforcement Learning: An Introduction",
  },
};
