"use client";
import LiquidDemo from "@/components/LiquidDemo";
import AppearanceRail from "@/components/AppearanceRail";
import AlgorithmBookCitation from "@/components/AlgorithmBookCitation";
import {algorithmBook, sectionReading} from "@/lib/algorithm-book";

import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";

import { heat, heatInk } from "./heat";
import StudioTitle from "./StudioTitle";
import ModuleSphere from "./ModuleSphere";

const moduleNames = {
  sort: "General Algorithm",
  kmeans: "Machine Learning",
  xor: "Deep Learning",
  bandit: "Reinforcement Learning",
} as const;
type Lang = "zh" | "en";
type Experiment = "kmeans" | "sort" | "xor" | "bandit";
type Point = { x: number; y: number; group: number };
type KState = {
  points: Point[];
  centers: Point[];
  phase: "assign" | "center";
  step: number;
};
type SortState = {
  values: number[];
  index: number;
  phase: "compare" | "insert";
  step: number;
};
type XorState = { weights: number[]; epoch: number; loss: number };
type BanditState = {
  counts: number[];
  values: number[];
  step: number;
  last: null | { arm: number; reward: number; explore: boolean };
};

const copy = {
  zh: {
    lab: "{ } 实验室",
    title: "Algorithm Playground",
    language: "EN",
    index: "算法索引",
    general: "通用算法",
    ai: "人工智能",
    machine: "机器学习",
    deep: "深度学习",
    reinforce: "强化学习",
    insertion: "插入排序",
    kmeans: "K-Means 聚类",
    xor: "XOR 神经网络",
    bandit: "ε-greedy 多臂老虎机",
    previous: "上一步",
    next: "下一步",
    play: "播放",
    pause: "暂停",
    reset: "重置",
    params: "参数",
    sources: "教科书与来源",
    step: "步骤",
    menu: "打开算法索引",
    close: "关闭",
  },
  en: {
    lab: "{ } LAB",
    title: "Algorithm Playground",
    language: "中文",
    index: "Algorithm index",
    general: "GENERAL",
    ai: "ARTIFICIAL INTELLIGENCE",
    machine: "Machine learning",
    deep: "Deep learning",
    reinforce: "Reinforcement learning",
    insertion: "Insertion sort",
    kmeans: "K-Means clustering",
    xor: "XOR neural network",
    bandit: "ε-greedy bandit",
    previous: "Previous",
    next: "Next step",
    play: "Play",
    pause: "Pause",
    reset: "Reset",
    params: "Parameters",
    sources: "Textbooks & sources",
    step: "Step",
    menu: "Open algorithm index",
    close: "Close",
  },
};

const groupStops = [0, 4, 2, 6];
const palette = groupStops.map((i) => heat[i]);
const initialPoints: Point[] = [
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
const centerSeeds: Point[] = [
  { x: 92, y: 95, group: 0 },
  { x: 318, y: 99, group: 1 },
  { x: 230, y: 285, group: 2 },
  { x: 346, y: 262, group: 3 },
];

const epochsPerStep = 100;

function seededWeights() {
  return [-0.7, 0.55, 0.25, -0.35, 0.8, -0.15, 0.4, -0.6, 0.2];
}

function sigmoid(x: number) {
  return 1 / (1 + Math.exp(-x));
}

function xorForward(w: number[], a: number, b: number) {
  const h1 = sigmoid(w[0] * a + w[1] * b + w[2]);
  const h2 = sigmoid(w[3] * a + w[4] * b + w[5]);
  return { h1, h2, out: sigmoid(w[6] * h1 + w[7] * h2 + w[8]) };
}

function trainXor(prev: XorState, rate: number): XorState {
  const w = [...prev.weights];

  for (const [a, b, target] of [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 0],
  ]) {
    const { h1, h2, out } = xorForward(w, a, b);

    const dOut = (out - target) * out * (1 - out);
    const dH1 = dOut * w[6] * h1 * (1 - h1);
    const dH2 = dOut * w[7] * h2 * (1 - h2);
    w[6] -= rate * dOut * h1;
    w[7] -= rate * dOut * h2;
    w[8] -= rate * dOut;
    w[0] -= rate * dH1 * a;
    w[1] -= rate * dH1 * b;
    w[2] -= rate * dH1;
    w[3] -= rate * dH2 * a;
    w[4] -= rate * dH2 * b;
    w[5] -= rate * dH2;
  }
  const loss =
    [
      [0, 0, 0],
      [0, 1, 1],
      [1, 0, 1],
      [1, 1, 0],
    ].reduce(
      (sum, [a, b, target]) => sum + (xorForward(w, a, b).out - target) ** 2,
      0,
    ) / 4;
  return { weights: w, epoch: prev.epoch + 1, loss };
}

function seededRandom(n: number) {
  let x = (n + 17) * 2654435761;
  x = Math.imul(x ^ (x >>> 15), 1 | x);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

const info = {
  kmeans: {
    name: ["K-Means 聚类", "K-Means clustering"],
    question: [
      "这些点会自然分成哪几组？",
      "How do these points naturally form groups?",
    ],
    source: ["ISLP 第 12 章", "ISLP chapter 12"],
    url: "https://islp.readthedocs.io/en/latest/labs/Ch12-unsup-lab.html",
  },
  sort: {
    name: ["插入排序", "Insertion sort"],
    question: [
      "怎样把下一颗球插进已经排好的部分？",
      "Where should the next ball enter the sorted row?",
    ],
    source: [sectionReading("2.1", false), sectionReading("2.1", true)],
    url: algorithmBook.url,
  },
  xor: {
    name: ["XOR 神经网络", "XOR neural network"],
    question: [
      "一个微型网络能学会“恰好一个为真”吗？",
      "Can a tiny network learn “exactly one is true”?",
    ],
    source: ["Deep Learning 第 6 章", "Deep Learning chapter 6"],
    url: "https://www.deeplearningbook.org/contents/mlp.html",
  },
  bandit: {
    name: ["ε-greedy 多臂老虎机", "ε-greedy bandit"],
    question: [
      "现在应该尝试新选择，还是相信当前最佳？",
      "Should we try something new or trust the current best?",
    ],
    source: ["Sutton & Barto 第 2 章", "Sutton & Barto chapter 2"],
    url: "https://incompleteideas.net/book/the-book-2nd.html",
  },
} satisfies Record<
  Experiment,
  { name: string[]; question: string[]; source: string[]; url: string }
>;

function advanceK(prev: KState): KState {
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

function advanceSort(prev: SortState): SortState {
  if (prev.index >= prev.values.length) return prev;
  if (prev.phase === "compare") {
    return {
      ...prev,
      phase: "insert",
      step: prev.step + 1,
    };
  }
  const values = [...prev.values];
  const value = values[prev.index];
  let at = prev.index;
  while (at > 0 && values[at - 1] > value) {
    values[at] = values[at - 1];
    at--;
  }
  values[at] = value;
  return {
    values,
    index: prev.index + 1,
    phase: "compare",
    step: prev.step + 1,
  };
}

function advanceXor(prev: XorState, rate: number): XorState {
  let trained = prev;
  for (let epoch = 0; epoch < epochsPerStep; epoch++)
    trained = trainXor(trained, rate);
  return trained;
}

function advanceBandit(prev: BanditState, epsilon: number): BanditState {
  const explore = seededRandom(prev.step * 3) < epsilon;
  const arm = explore
    ? Math.floor(seededRandom(prev.step * 3 + 1) * 3)
    : prev.values.indexOf(Math.max(...prev.values));
  const reward =
    seededRandom(prev.step * 3 + 2) < [0.28, 0.52, 0.72][arm] ? 1 : 0;
  const counts = [...prev.counts];
  const values = [...prev.values];
  counts[arm] += 1;
  values[arm] += (reward - values[arm]) / counts[arm];
  return {
    counts,
    values,
    step: prev.step + 1,
    last: { arm, reward, explore },
  };
}

export default function Laboratory({
  initialExperiment,
  initialLanguage,
}: {
  initialExperiment: Experiment;
  initialLanguage: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initialLanguage);
  const [active, setActive] = useState<Experiment>(initialExperiment);
  const [dockActive, setDockActive] = useState<Experiment | "home" | "sources">(
    "home",
  );
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [k, setK] = useState(3);
  const [kState, setKState] = useState<KState>({
    points: initialPoints,
    centers: centerSeeds.slice(0, 3),
    phase: "assign",
    step: 0,
  });
  const [kHistory, setKHistory] = useState<KState[]>([]);
  const [sortMode, setSortMode] = useState<"near" | "reverse">("near");
  const [sortState, setSortState] = useState<SortState>({
    values: [1, 3, 2, 5, 4, 7, 6],
    index: 1,
    phase: "compare",
    step: 0,
  });
  const [sortHistory, setSortHistory] = useState<SortState[]>([]);
  const [rate, setRate] = useState(0.8);
  const [xorState, setXorState] = useState<XorState>({
    weights: seededWeights(),
    epoch: 0,
    loss: 0.25,
  });
  const [xorHistory, setXorHistory] = useState<XorState[]>([]);
  const [epsilon, setEpsilon] = useState(0.2);
  const [bandit, setBandit] = useState<BanditState>({
    counts: [0, 0, 0],
    values: [0, 0, 0],
    step: 0,
    last: null,
  });
  const [banditHistory, setBanditHistory] = useState<BanditState[]>([]);
  const plotRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<number | null>(null);
  const t = copy[lang];
  const li = lang === "zh" ? 0 : 1;

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    const url = new URL(window.location.href);
    if (url.searchParams.has("experiment") || active !== "kmeans")
      url.searchParams.set("experiment", active);
    if (url.searchParams.has("lang") || lang !== "zh")
      url.searchParams.set("lang", lang);
    window.history.replaceState(window.history.state, "", url);
  }, [active, lang]);

  const currentStep =
    active === "kmeans"
      ? kState.step
      : active === "sort"
        ? sortState.step
        : active === "xor"
          ? xorState.epoch / epochsPerStep
          : bandit.step;
  const [extent, setExtent] = useState<Record<Experiment, number>>({
    sort: 12,
    kmeans: 24,
    xor: 24,
    bandit: 24,
  });
  const seek = (target: number) => {
    const step =
      active === "sort"
        ? Math.min(12, Math.max(0, target))
        : Math.max(0, target);
    if (step === currentStep) return;
    function move<T>(
      state: T,
      history: T[],
      advance: (s: T) => T,
      at: (s: T) => number,
      setState: (s: T) => void,
      setHistory: (h: T[]) => void,
    ) {
      if (step < currentStep) {
        let i = history.length - 1;
        while (i >= 0 && at(history[i]) > step) i--;
        if (i >= 0) {
          setState(history[i]);
          setHistory(history.slice(0, i));
        }
        return;
      }
      const prior = [...history];
      while (at(state) < step) {
        prior.push(state);
        state = advance(state);
      }
      setHistory(prior);
      setState(state);
    }
    if (active === "sort")
      move(
        sortState,
        sortHistory,
        advanceSort,
        (s) => s.step,
        setSortState,
        setSortHistory,
      );
    if (active === "kmeans")
      move(kState, kHistory, advanceK, (s) => s.step, setKState, setKHistory);
    if (active === "xor")
      move(
        xorState,
        xorHistory,
        (s) => advanceXor(s, rate),
        (s) => s.epoch / epochsPerStep,
        setXorState,
        setXorHistory,
      );
    if (active === "bandit")
      move(
        bandit,
        banditHistory,
        (s) => advanceBandit(s, epsilon),
        (s) => s.step,
        setBandit,
        setBanditHistory,
      );
    if (step > extent[active])
      setExtent((prev) => ({ ...prev, [active]: Math.ceil(step / 24) * 24 }));
  };
  const next = () => seek(currentStep + 1);
  const finished =
    active === "sort" && sortState.index >= sortState.values.length;
  useEffect(() => {
    if (finished) {
      setPlaying(false);
      return;
    }
    if (!playing) return;
    const id = window.setTimeout(next, 850);
    return () => window.clearTimeout(id);
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        (event.target as Element)?.closest(
          'input, button, a, select, textarea, [role="slider"], [role="option"], [role="listbox"]',
        )
      )
        return;
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") undo();
      if (event.key === " ") {
        event.preventDefault();
        togglePlayback();
      }
      if (event.key.toLowerCase() === "r") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!window.matchMedia("(max-width: 700px)").matches) return;
    document.querySelector(`[data-dock="${dockActive}"]`)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [dockActive]);

  useEffect(() => {
    const syncDockToView = () => {
      const masthead = document.getElementById("home")?.getBoundingClientRect();
      const sources = document
        .getElementById("sources")
        ?.getBoundingClientRect();
      const topClearance = window.matchMedia("(max-width: 700px)").matches
        ? 69
        : 0;
      if (
        masthead &&
        masthead.bottom > topClearance + 24 &&
        masthead.top < window.innerHeight
      ) {
        setDockActive("home");
        return;
      }
      if (
        sourcesOpen &&
        sources &&
        sources.top < window.innerHeight * 0.8 &&
        sources.bottom > topClearance
      ) {
        setDockActive("sources");
        return;
      }
      setDockActive(active);
    };
    syncDockToView();
    window.addEventListener("scroll", syncDockToView, { passive: true });
    window.addEventListener("resize", syncDockToView);
    return () => {
      window.removeEventListener("scroll", syncDockToView);
      window.removeEventListener("resize", syncDockToView);
    };
  }, [active, sourcesOpen]);

  const undo = () => {
    setPlaying(false);
    const apply = <T,>(
      history: T[],
      setHistory: React.Dispatch<React.SetStateAction<T[]>>,
      setState: React.Dispatch<React.SetStateAction<T>>,
    ) => {
      if (!history.length) return;
      setState(history[history.length - 1]);
      setHistory(history.slice(0, -1));
    };
    if (active === "kmeans") apply(kHistory, setKHistory, setKState);
    if (active === "sort") apply(sortHistory, setSortHistory, setSortState);
    if (active === "xor") apply(xorHistory, setXorHistory, setXorState);
    if (active === "bandit") apply(banditHistory, setBanditHistory, setBandit);
  };

  const reset = () => {
    setExtent((prev) => ({ ...prev, [active]: active === "sort" ? 12 : 24 }));
    setPlaying(false);
    if (active === "kmeans") {
      setKState({
        points: initialPoints,
        centers: centerSeeds.slice(0, k),
        phase: "assign",
        step: 0,
      });
      setKHistory([]);
    }
    if (active === "sort") {
      setSortState({
        values:
          sortMode === "near" ? [1, 3, 2, 5, 4, 7, 6] : [7, 6, 5, 4, 3, 2, 1],
        index: 1,
        phase: "compare",
        step: 0,
      });
      setSortHistory([]);
    }
    if (active === "xor") {
      setXorState({ weights: seededWeights(), epoch: 0, loss: 0.25 });
      setXorHistory([]);
    }
    if (active === "bandit") {
      setBandit({ counts: [0, 0, 0], values: [0, 0, 0], step: 0, last: null });
      setBanditHistory([]);
    }
  };

  function nextActionLabel() {
    if (finished) return li ? "Run again" : "重新演示";
    if (playing) return t.pause;
    if (active === "kmeans") {
      return kState.phase === "assign"
        ? li
          ? "Assign points"
          : "给样本分组"
        : li
          ? "Move centers"
          : "移动中心";
    }
    if (active === "xor")
      return li ? `Train ${epochsPerStep} epochs` : `训练 ${epochsPerStep} 轮`;
    if (active === "bandit")
      return li ? "Choose an action" : "让智能体选择一次";
    const value = sortState.values[sortState.index];
    if (sortState.phase === "compare")
      return li ? `Compare ${value}` : `比较 ${value}`;
    if (value >= sortState.values[sortState.index - 1])
      return li ? `Keep ${value} in place` : `确认 ${value} 的位置`;
    return li ? `Insert ${value}` : `插入 ${value}`;
  }
  const togglePlayback = () => {
    if (finished) reset();
    setPlaying(finished || !playing);
  };

  const choose = (id: Experiment) => {
    if (id === "sort") {
      window.location.assign("/general?lang=" + lang);
      return;
    }
    setActive(id);
    setDockActive(id);
    setPlaying(false);
    window.requestAnimationFrame(() =>
      document.getElementById("workspace")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      }),
    );
  };

  const goHome = () => {
    setDockActive("home");
    document.getElementById("home")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
  };

  const goSources = () => {
    setSourcesOpen(true);
    setDockActive("sources");
    requestAnimationFrame(() =>
      document.getElementById("sources")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "center",
      }),
    );
  };

  const beginKMeans = () => {
    setPlaying(false);
    if (active !== "kmeans") setActive("kmeans");
    setDockActive("kmeans");
    if (kState.step + 1 > extent.kmeans)
      setExtent((e) => ({ ...e, kmeans: e.kmeans + 24 }));
    setKHistory((h) => [...h, kState]);
    setKState(advanceK(kState));
    window.requestAnimationFrame(() =>
      document.getElementById("workspace")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "start",
      }),
    );
  };

  const onDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragging.current === null || !plotRef.current) return;
    const matrix = plotRef.current.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    const index = dragging.current;
    const x = Math.max(24, Math.min(396, point.x));
    const y = Math.max(24, Math.min(336, point.y));
    setKState((prev) => ({
      ...prev,
      points: prev.points.map((p, i) => (i === index ? { ...p, x, y } : p)),
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="site"
        style={
          {
            "--heat-cool": heat[0],
            "--heat-warm": heat[5],
          } as React.CSSProperties
        }
      >
        <div className="home-preferences">
          <AppearanceRail english={lang === "en"} />
          <Button
            size="custom"
            variant="ghost"
            className="language"
            onClick={() => setLang(lang === "zh" ? "en" : "zh")}
            aria-label={lang === "zh" ? "Switch to English" : "切换至中文"}
          >
            {lang === "zh" ? "中文 / EN" : "EN / 中文"}
          </Button>
        </div>

        <section className="masthead" id="home">
          <div className="masthead-title">
            <StudioTitle />
          </div>
          <div className="marks" aria-label={t.index}>
            <Mark
              lang={lang}
              kind="sort"
              label={moduleNames.sort}
              onClick={() => choose("sort")}
            />
            <Mark
              lang={lang}
              kind="kmeans"
              label={moduleNames.kmeans}
              onClick={() => choose("kmeans")}
            />
            <Mark
              lang={lang}
              kind="xor"
              label={moduleNames.xor}
              onClick={() => choose("xor")}
            />
            <Mark
              lang={lang}
              kind="bandit"
              label={moduleNames.bandit}
              onClick={() => choose("bandit")}
            />
          </div>
          <Button
            size="custom"
            variant="ghost"
            className="masthead-action"
            onClick={beginKMeans}
          >
            {lang === "zh" ? "下一步：运行 K-Means" : "Next: run K-Means"}{" "}
            <span>↓</span>
          </Button>
        </section>

        <main className="workbench" id="workspace">
          <div className="workbench-heading">
            <p>
              {active === "kmeans"
                ? t.machine
                : active === "sort"
                  ? t.general
                  : active === "xor"
                    ? t.deep
                    : t.reinforce}
            </p>
            <h2>{info[active].name[li]}</h2>
            <h3>{info[active].question[li]}</h3>
          </div>

          <section className={`experiment experiment-${active}`}>
            <LiquidDemo
              key={active}
              className="visual"
              frame={{ kmeans: kState, sort: sortState, xor: xorState, bandit }[active]}
            >
              {active === "kmeans" && (
                <KMeansPlot
                  state={kState}
                  plotRef={plotRef}
                  dragging={dragging}
                  onDrag={onDrag}
                  setHistory={setKHistory}
                />
              )}
              {active === "sort" && <SortPlot state={sortState} li={li} />}
              {active === "xor" && <XorPlot state={xorState} />}
              {active === "bandit" && <BanditPlot state={bandit} li={li} />}
            </LiquidDemo>
            <div className="step-note" aria-live="polite">
              <p>
                {stepDescription(
                  active,
                  li,
                  kState,
                  sortState,
                  xorState,
                  bandit,
                )}
              </p>
            </div>
          </section>

          <div className="workspace-controls">
            <div className="action-row">
              <Button
                size="custom"
                className="advance-action"
                onClick={finished || playing ? togglePlayback : next}
              >
                {finished && <RotateCcw aria-hidden="true" />}
                {playing && !finished && <Pause aria-hidden="true" />}
                {nextActionLabel()}
                {!finished && !playing && <ArrowRight aria-hidden="true" />}
              </Button>
              {!finished && !playing && (
                <Button
                  variant="ghost"
                  size="custom"
                  className="auto-action"
                  onClick={togglePlayback}
                >
                  <Play aria-hidden="true" />
                  {li ? "Autoplay" : "连续播放"}
                </Button>
              )}
            </div>
            <div className="step-tools">
              <div className="step-readout">
                <span>{li ? "Step" : "步骤"}</span>
                <output className="step-count">
                  {String(currentStep).padStart(2, "0")}
                </output>
                {active === "sort" && (
                  <span className="step-total">/ {extent.sort}</span>
                )}
              </div>
              <div className="parameter-inline" key={active}>
                {active === "kmeans" && (
                  <div className="param-field">
                    <span>
                      K <b>{k}</b>
                    </span>
                    <Slider
                      aria-label="K"
                      min={2}
                      max={4}
                      value={[k]}
                      onValueChange={([n]) => {
                        setPlaying(false);
                        setK(n);
                        setKState({
                          points: initialPoints,
                          centers: centerSeeds.slice(0, n),
                          phase: "assign",
                          step: 0,
                        });
                        setKHistory([]);
                      }}
                    />
                  </div>
                )}
                {active === "sort" && (
                  <div className="order-select">
                    <span id="order-label">
                      {li ? "Starting order" : "初始顺序"}
                    </span>
                    <Select
                      value={sortMode}
                      onValueChange={(mode) => {
                        if (mode !== "near" && mode !== "reverse") return;
                        setPlaying(false);
                        setSortMode(mode);
                        setSortState({
                          values:
                            mode === "near"
                              ? [1, 3, 2, 5, 4, 7, 6]
                              : [7, 6, 5, 4, 3, 2, 1],
                          index: 1,
                          phase: "compare",
                          step: 0,
                        });
                        setSortHistory([]);
                      }}
                    >
                      <SelectTrigger size="sm" aria-labelledby="order-label">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent position="popper" align="end">
                        <SelectItem value="near">
                          {li ? "Near-sorted" : "近乎有序"}
                        </SelectItem>
                        <SelectItem value="reverse">
                          {li ? "Reversed" : "逆序"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {active === "xor" && (
                  <div className="param-field">
                    <span>
                      {lang === "zh" ? "学习率" : "Learning rate"}{" "}
                      <b>{rate.toFixed(1)}</b>
                    </span>
                    <Slider
                      aria-label={lang === "zh" ? "学习率" : "Learning rate"}
                      min={0.1}
                      max={2}
                      step={0.1}
                      value={[rate]}
                      onValueChange={([n]) => setRate(n)}
                    />
                  </div>
                )}
                {active === "bandit" && (
                  <div className="param-field">
                    <span>
                      ε <b>{epsilon.toFixed(1)}</b>
                    </span>
                    <Slider
                      aria-label="epsilon"
                      min={0}
                      max={1}
                      step={0.1}
                      value={[epsilon]}
                      onValueChange={([n]) => setEpsilon(n)}
                    />
                  </div>
                )}
              </div>
              {(currentStep > 0 ||
                (active === "kmeans" && kHistory.length > 0)) &&
                !finished && (
                  <Button
                    size="custom"
                    variant="ghost"
                    className="reset-control"
                    onClick={reset}
                    aria-label={li ? "Restart experiment" : "重新开始实验"}
                    title={li ? "Restart experiment" : "重新开始实验"}
                  >
                    <RotateCcw aria-hidden="true" />
                  </Button>
                )}
            </div>
            <Slider
              className="step-scrubber"
              min={0}
              max={extent[active]}
              value={[currentStep]}
              style={
                {
                  "--segments": Math.min(24, extent[active]),
                } as React.CSSProperties
              }
              aria-label={li ? "Scrub steps" : "拖动查看步骤"}
              aria-valuetext={t.step + " " + currentStep}
              onValueChange={([step]) => {
                setPlaying(false);
                seek(step);
              }}
            />
          </div>

          <Collapsible
            className="sources"
            id="sources"
            open={sourcesOpen}
            onOpenChange={setSourcesOpen}
          >
            <CollapsibleTrigger>
              {t.sources}
              <span aria-hidden="true">{sourcesOpen ? "−" : "＋"}</span>
            </CollapsibleTrigger>
            <CollapsibleContent className="source-list">
              {(Object.keys(info) as Experiment[]).map((id) => id === "sort" ? (
                <div key={id} className="source-book">
                  <span>{info[id].name[li]} · §2.1</span>
                  <AlgorithmBookCitation english={lang === "en"} />
                </div>
              ) : (
                <a
                  key={id}
                  className={active === id ? "current" : ""}
                  href={info[id].url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{info[id].name[li]}</span>
                  {info[id].source[li]} ↗
                </a>
              ))}
            </CollapsibleContent>
          </Collapsible>
        </main>

        <nav className="dock" aria-label={t.index}>
          <div className="dock-track">
            <DockButton
              id="home"
              active={dockActive === "home"}
              label={lang === "zh" ? "主页" : "Home"}
              onClick={goHome}
            />
            <DockButton
              id="sort"
              active={dockActive === "sort"}
              label={moduleNames.sort}
              onClick={() => choose("sort")}
            />
            <DockButton
              id="kmeans"
              active={dockActive === "kmeans"}
              label={moduleNames.kmeans}
              onClick={() => choose("kmeans")}
            />
            <DockButton
              id="xor"
              active={dockActive === "xor"}
              label={moduleNames.xor}
              onClick={() => choose("xor")}
            />
            <DockButton
              id="bandit"
              active={dockActive === "bandit"}
              label={moduleNames.bandit}
              onClick={() => choose("bandit")}
            />
            <DockButton
              id="sources"
              active={dockActive === "sources"}
              label={t.sources}
              onClick={goSources}
            />
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
}

function Mark({
  lang,
  kind,
  label,
  onClick,
}: {
  lang: Lang;
  kind: Experiment;
  label: string;
  onClick: () => void;
}) {
  const previewLabel =
    lang === "zh" ? `预览 ${label} 动画` : `Preview ${label} animation`;
  const description =
    lang === "zh"
      ? "机器人尝试 A 得到 0，尝试 B 得到 +1，随后根据奖励再次选择 B。"
      : "The agent tries A for zero reward, tries B for +1, then chooses B again based on its reward.";
  const networkDescription =
    lang === "zh"
      ? "四层全连接神经网络，输入层 3 个节点，两个隐藏层各 5 个节点，输出层 2 个节点。"
      : "Fully connected network with 3 inputs, two hidden layers of 5 neurons each, and 2 outputs.";
  return (
    <div className={`mark mark-${kind}`}>
      <Button
        size="custom"
        variant="ghost"
        type="button"
        className="mark-preview"
        aria-label={previewLabel}
        aria-description={
          kind === "xor"
            ? networkDescription
            : kind === "bandit"
              ? description
              : undefined
        }
      >
        <ModuleSphere kind={kind} english={lang === "en"} />
      </Button>
      <Button
        size="custom"
        variant="ghost"
        type="button"
        className="mark-link"
        onClick={onClick}
      >
        {label}
      </Button>
    </div>
  );
}

function DockButton({
  id,
  active,
  label,
  onClick,
}: {
  id: Experiment | "home" | "sources";
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  const hasIconMotion = id === "home" || id === "sources";
  function animateIcon(button: HTMLButtonElement) {
    if (
      !hasIconMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    button
      .querySelectorAll<SVGAnimationElement>('svg [begin="indefinite"]')
      .forEach((animation) => animation.beginElement());
  }
  return (
    <Button
      size="custom"
      variant="ghost"
      className={`dock-item ${active ? "active" : ""}`}
      onPointerEnter={
        hasIconMotion
          ? (e) => {
              if (e.pointerType !== "touch") animateIcon(e.currentTarget);
            }
          : undefined
      }
      onFocus={
        hasIconMotion
          ? (e) => {
              if (e.currentTarget.matches(":focus-visible"))
                animateIcon(e.currentTarget);
            }
          : undefined
      }
      onClick={(e) => {
        animateIcon(e.currentTarget);
        onClick();
      }}
      aria-current={active ? "page" : undefined}
      data-dock={id}
    >
      <DockIcon id={id} />
      <span>{label}</span>
    </Button>
  );
}

function DockIcon({ id }: { id: Experiment | "home" | "sources" }) {
  if (id === "home")
    return (
      <svg
        className="dock-symbol"
        viewBox="0 0 40 32"
        aria-hidden="true"
        focusable="false"
      >
        {/* Two carved braces share an arch. The opening is unpainted, down to the threshold. */}
        <path
          fill="currentColor"
          d="M19.2 2.5C11.5 2.5 7.4 6.4 7.4 12c0 2-1.7 3.6-4.3 4.3 2.7.9 4.3 2.4 4.3 4.8v3.5l5.7-1.5v-4.2c0-4.7 2.5-7.6 6.1-8.2Z"
        />
        <path
          fill="currentColor"
          d="M20.8 2.5c7.7 0 11.8 3.9 11.8 9.5 0 2 1.7 3.6 4.3 4.3-2.7.9-4.3 2.4-4.3 4.8v3.5l-5.7-1.5v-4.2c0-4.7-2.5-7.6-6.1-8.2Z"
        />
        <path
          fill="var(--muted-foreground)"
          d="m26.9 23.1-3.1-2.2v-3.3c0-2.9-.9-5.3-3-6.9 3.6.6 6.1 3.5 6.1 8.2Z"
        />
        <circle
          className="home-drop"
          cx="13.4"
          cy="26.5"
          r="3.7"
          fill={heat[3]}
        >
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;-.7 .1;7 -6.6;7 -6.6;0 0"
            begin="indefinite"
            dur="1050ms"
            restart="whenNotActive"
            keyTimes="0;.12;.56;.73;1"
            calcMode="spline"
            keySplines=".3 0 .7 1;.45 0 .2 1;0 0 1 1;.45 0 .25 1"
          />
          <animate
            attributeName="r"
            values="3.7;3.7;2;2;3.7"
            begin="indefinite"
            dur="1050ms"
            restart="whenNotActive"
            keyTimes="0;.12;.56;.73;1"
            calcMode="spline"
            keySplines=".3 0 .7 1;.45 0 .2 1;0 0 1 1;.45 0 .25 1"
          />
        </circle>
      </svg>
    );
  if (id === "sources")
    return (
      <svg
        className="dock-symbol"
        viewBox="0 0 40 32"
        aria-hidden="true"
        focusable="false"
      >
        <path
          fill="currentColor"
          d="M2.7 8.7c6.7-.8 12.3.8 17.3 4.7 5-3.9 10.6-5.5 17.3-4.7v16.7c-6.3-.7-12.3.6-17.3 3.6-5-3-11-4.3-17.3-3.6Z"
        />
        <g
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          fill="var(--background)"
        >
          <path d="M5.3 4.3c5.4-.5 10.8 1.2 14.7 5v16.3c-4.3-3.4-9.4-4.9-14.7-4.4Z" />
          <path d="M20 9.3c3.9-3.8 9.3-5.5 14.7-5v16.9c-5.3-.5-10.4 1-14.7 4.4Z" />
        </g>
        <path
          fill={heat[5]}
          d="M26 5.3a21 21 0 0 1 5.6-1.2v11.5l-2.8-1.7-2.8 2.9Z"
        />
        <path
          className="turning-page"
          fill="var(--surface)"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        >
          {/* The two spine anchors stay fixed as the free edge curls across them. */}
          <animate
            attributeName="d"
            begin="indefinite"
            dur="840ms"
            restart="whenNotActive"
            calcMode="spline"
            keyTimes="0;0.32;0.52;0.78;1"
            keySplines=".3 0 .8 .7;.3 .35 .7 .8;.2 .4 .6 .95;.25 .5 .4 1"
            values={[
              "M20 9.3 Q26 3.5 34.7 4.3 Q35 12.5 34.7 21.2 Q26.5 20.7 20 25.6 Z",
              "M20 9.3 Q23 2.5 30 1.6 Q32 10 30.7 17.9 Q24.8 18.2 20 25.6 Z",
              "M20 9.3 Q18.6 3.8 19.4 1 Q22.5 9 21.7 17.3 Q19.7 21 20 25.6 Z",
              "M20 9.3 Q17.1 2.1 10.4 2.5 Q9.2 11 10 18.9 Q15.8 18.8 20 25.6 Z",
              "M20 9.3 Q13.3 3.6 5.3 4.3 Q5.3 12.5 5.3 21.2 Q13.5 20.7 20 25.6 Z",
            ].join(";")}
          />
        </path>
      </svg>
    );
  return <ModuleSphere kind={id} compact />;
}

function KMeansPlot({
  state,
  plotRef,
  dragging,
  onDrag,
  setHistory,
}: {
  state: KState;
  plotRef: React.RefObject<SVGSVGElement | null>;
  dragging: React.MutableRefObject<number | null>;
  onDrag: (e: React.PointerEvent<SVGSVGElement>) => void;
  setHistory: React.Dispatch<React.SetStateAction<KState[]>>;
}) {
  return (
    <div className="plot-wrap">
      <svg
        ref={plotRef}
        className="plot"
        viewBox="0 0 420 360"
        onPointerMove={onDrag}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
        aria-label="K-Means scatter plot"
      >
        {state.phase === "center" && (
          <g className="assignment-lines" key={state.step} aria-hidden="true">
            {state.points.map((p, i) => {
              const center = state.centers[p.group];
              return (
                <line
                  key={i}
                  x1={p.x}
                  y1={p.y}
                  x2={center.x}
                  y2={center.y}
                  stroke={palette[p.group]}
                  pathLength={1}
                />
              );
            })}
          </g>
        )}
        {state.points.map((p, i) => (
          <motion.g
            key={i}
            className="data-point"
            initial={false}
            animate={{ x: p.x, y: p.y }}
            transition={{ type: "spring", stiffness: 220, damping: 25 }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setHistory((h) => [...h, state]);
              dragging.current = i;
            }}
          >
            <circle r="12" fill="transparent" />
            <circle
              r="6.8"
              data-liquid-node={`point-${i}`}
              data-liquid-state={`${p.x},${p.y},${p.group}`}
              fill={palette[p.group] ?? "var(--unassigned)"}
            />
            <text
              y={2.5}
              style={{ fill: heatInk[groupStops[p.group]] }}
            >
              {p.group >= 0 ? String.fromCharCode(97 + p.group) : ""}
            </text>
          </motion.g>
        ))}
        {state.centers.map((c, i) => (
          <motion.g
            key={i}
            className="center"
            initial={false}
            animate={{ x: c.x, y: c.y }}
            transition={{ duration: 0.48, ease: "easeInOut" }}
          >
            <circle
              r="14"
              fill={palette[i]}
              data-liquid-node={`center-${i}`}
              data-liquid-state={`${c.x},${c.y}`}
            />
            <text y="4" style={{ fill: heatInk[groupStops[i]] }}>
              {String.fromCharCode(65 + i)}
            </text>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}

function SortPlot({ state, li }: { state: SortState; li: number }) {
  const reduced = useReducedMotion();
  return (
    <div className="sort-stage">
      <div className="ball-row">
        {state.values.map((n, i) => (
          <motion.div
            layout
            key={n}
            data-liquid-node={`sort-${n}`}
            data-liquid-state={`${i}-${i === state.index ? state.phase : ""}`}
            style={{ backgroundColor: heat[n - 1], color: heatInk[n - 1] }}
            className={`sort-ball ${i === state.index ? "current" : ""} ${i < state.index ? "sorted" : ""} ${state.index < state.values.length && i === state.index - 1 ? "comparison" : ""}`}
            animate={{
              y: i === state.index ? (state.phase === "insert" ? -27 : -15) : 0,
            }}
            transition={
              reduced
                ? { duration: 0 }
                : {
                    layout: { type: "spring", stiffness: 210, damping: 23 },
                    y: { type: "spring", stiffness: 240, damping: 19 },
                  }
            }
          >
            <span>{n}</span>
          </motion.div>
        ))}
      </div>
      <div className="sort-caption">
        <span>
          {Math.min(state.index, state.values.length)} / {state.values.length}{" "}
          {["已排序", "sorted"][li]}
        </span>
      </div>
    </div>
  );
}

function XorPlot({ state }: { state: XorState }) {
  const cases = [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 0],
  ];
  const links = [
    [70, 65, 220, 65],
    [70, 65, 220, 155],
    [70, 155, 220, 65],
    [70, 155, 220, 155],
    [220, 65, 365, 110],
    [220, 155, 365, 110],
  ];
  return (
    <div className="xor-stage">
      <div className="network-stage">
        <svg viewBox="0 0 440 220" className="network">
          {links.map(([x1, y1, x2, y2], i) => (
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={
                  state.weights[
                    i < 4 ? (i % 2) * 3 + Math.floor(i / 2) : 6 + i - 4
                  ] > 0
                    ? "positive"
                    : "negative"
                }
              />
              {state.epoch > 0 && (
                <line
                  key={state.epoch}
                  className="signal-wave"
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  pathLength={1}
                  style={{
                    animationDelay: i < 4 ? "0ms" : "330ms",
                    stroke: i < 4 ? heat[0] : heat[4],
                  }}
                />
              )}
            </g>
          ))}
          <g>
            <circle
              cx="70" cy="65" r="15"
              data-liquid-node="x1"
              data-liquid-state={state.epoch}
            />
            <text x="70" y="70">
              x₁
            </text>
            <circle
              cx="70" cy="155" r="15"
              data-liquid-node="x2"
              data-liquid-state={state.epoch}
            />
            <text x="70" y="160">
              x₂
            </text>
          </g>
          <g>
            <circle
              cx="220" cy="65" r="15"
              data-liquid-node="h1"
              data-liquid-state={state.epoch}
              data-liquid-delay="140"
            />
            <text x="220" y="70">
              h₁
            </text>
            <circle
              cx="220" cy="155" r="15"
              data-liquid-node="h2"
              data-liquid-state={state.epoch}
              data-liquid-delay="140"
            />
            <text x="220" y="160">
              h₂
            </text>
          </g>
          <g>
            <circle
              cx="365" cy="110" r="17"
              data-liquid-node="out"
              data-liquid-state={state.epoch}
              data-liquid-delay="290"
              className="output"
            />
            <text x="365" y="115">
              ŷ
            </text>
          </g>
        </svg>
      </div>
      <div className="prediction-balls">
        {cases.map(([a, b, target]) => {
          const out = xorForward(state.weights, a, b).out;
          return (
            <motion.div
              key={`${a}${b}`}
              className="prediction-ball"
              data-liquid-node={`prediction-${a}-${b}`}
              data-liquid-state={out.toFixed(2)}
              data-liquid-delay="290"
              style={{
                backgroundColor: heat[Math.round(out * 6)],
                color: heatInk[Math.round(out * 6)],
              }}
              animate={{ scale: Math.round(out) === target ? 1 : 0.92 }}
            >
              <small>
                {a}⊕{b}
              </small>
              <b>
                {out.toFixed(2)}
                {Math.round(out) === target ? " ✓" : ""}
              </b>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function BanditPlot({ state, li }: { state: BanditState; li: number }) {
  const reduced = useReducedMotion();
  const positions = [80, 220, 360];
  return (
    <div className="bandit-stage">
      <div className="bandit-visual">
        <svg viewBox="0 0 440 240" className="bandit-lab">
          {state.values.map((_, i) => (
            <g
              key={i}
              className="action-ball"
              opacity={state.last && state.last.arm !== i ? 0.9 : 1}
            >
              <circle
                data-liquid-node={`arm-${i}`}
                data-liquid-state={`${state.counts[i]}-${i === state.last?.arm}`}
                cx={positions[i]}
                cy="120"
                r="19"
                fill={heat[[0, 3, 6][i]]}
              />
              <text x={positions[i]} y="125" fill={heatInk[[0, 3, 6][i]]}>
                {String.fromCharCode(65 + i)}
              </text>
            </g>
          ))}
          {state.last && (
            <motion.g
              key={state.step}
              className="reward-receipt"
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 0.36 }}
            >
              <text x={positions[state.last.arm]} y="83" textAnchor="middle">
                {["奖励", "Reward"][li]} {state.last.reward ? "+1" : "0"}
              </text>
            </motion.g>
          )}
        </svg>
      </div>
      <div className="bandit-estimates">
        {state.values.map((value, i) => (
          <div key={i} className={state.last?.arm === i ? "chosen" : ""}>
            <b>
              Q({String.fromCharCode(65 + i)}) = {value.toFixed(2)}
            </b>
            <span>
              N = {state.counts[i]}
              {state.last?.arm === i ? ` · r = ${state.last.reward}` : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function stepDescription(
  active: Experiment,
  li: number,
  k: KState,
  s: SortState,
  x: XorState,
  b: BanditState,
) {
  if (active === "kmeans")
    return k.phase === "assign"
      ? [
          "下一步：把每个点分给距离最近的中心。",
          "Next: assign every point to its nearest center.",
        ][li]
      : [
          "分组完成；下一步把中心移到每组的平均位置。",
          "Assigned; next, move each center to its group's mean.",
        ][li];
  if (active === "sort")
    return s.index >= s.values.length
      ? [
          "排序完成，每颗球都在正确位置。",
          "Sorted: every ball is now in its place.",
        ][li]
      : s.phase === "compare"
        ? [
            `比较 ${s.values[s.index]} 与左侧已排序的小球。`,
            `Compare ${s.values[s.index]} with the sorted balls to its left.`,
          ][li]
        : [
            `把 ${s.values[s.index]} 插入左侧的正确位置。`,
            `Insert ${s.values[s.index]} into the correct place on the left.`,
          ][li];
  if (active === "xor")
    return x.epoch === 0
      ? [
          "每一步用四组输入训练 100 轮。观察小球上的预测值。",
          "Each step trains the network for 100 epochs on all four inputs. Watch the predictions on the balls.",
        ][li]
      : [
          `已训练 ${x.epoch} 轮，平均误差为 ${x.loss.toFixed(3)}。`,
          `Trained ${x.epoch} epochs; mean loss is ${x.loss.toFixed(3)}.`,
        ][li];
  if (!b.last)
    return [
      "播放后，观察智能体选择哪个动作，以及它得到的奖励。",
      "Play to see which action the agent chooses and what reward it receives.",
    ][li];
  return b.last.explore
    ? [
        `探索了 ${String.fromCharCode(65 + b.last.arm)}，用奖励更新样本平均。`,
        `Explored ${String.fromCharCode(65 + b.last.arm)} and updated its sample average.`,
      ][li]
    : [
        `利用当前最佳 ${String.fromCharCode(65 + b.last.arm)}，再更新估计。`,
        `Exploited current best ${String.fromCharCode(65 + b.last.arm)} and updated its estimate.`,
      ][li];
}
