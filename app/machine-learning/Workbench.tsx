"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Slider } from "@/components/ui/slider";
import KMeansPlot from "@/components/KMeansPlot";
import LiquidDemo from "@/components/LiquidDemo";
import {
  initialPoints,
  centerSeeds,
  palette,
} from "@/lib/machine-learning/kmeans";
import { type Experiment } from "@/lib/machine-learning/catalog";
import {
  classes,
  cloud,
  clusterFrames,
  defaultAngle,
  distance2,
  fitLine,
  fitLogistic,
  nearest,
  neighbors,
  observations,
  principal,
  sum,
  traceTree,
  tree,
  type XY,
  type TreeNode,
} from "@/lib/machine-learning/math";
import { Plot, Segment, Dot, LabeledDot, TreeFigure, color } from "./Figures";
import { heat, heatInk } from "../heat";

export type Stage = { action: string; note: string; marker: string };
export type Work = {
  sequence?: boolean;
  plot: ReactNode;
  control?: ReactNode;
  stages: Stage[];
  inputs: Record<string, unknown>;
  result: string;
  calculation: string;
};
const coords = (points: XY[]) => points.map((p) => [p.x, p.y]);
const labeled = (points: typeof classes) =>
  points.map((p) => [p.x, p.y, p.label]);
const fixed = (n: number, d = 2) =>
  (Math.abs(n) < 0.5 * 10 ** -d ? 0 : n).toFixed(d);
function Dial({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = String,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <div className="ml-dial">
      <span>{label}</span>
      <Slider
        aria-label={label}
        aria-valuetext={format(value)}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
      />
      <output>{format(value)}</output>
    </div>
  );
}
function cuts(
  n: TreeNode,
  depth: number,
  maxDepth: number,
  xmin = -4,
  xmax = 4,
  ymin = -3.8,
  ymax = 3.8,
): ReactNode {
  if (!n.split || depth >= maxDepth) return null;
  const { cut, axis, left, right } = n.split;
  return axis === "x" ? (
    <>
      <Segment a={{ x: cut, y: ymin }} b={{ x: cut, y: ymax }} active />
      {cuts(left, depth + 1, maxDepth, xmin, cut, ymin, ymax)}
      {cuts(right, depth + 1, maxDepth, cut, xmax, ymin, ymax)}
    </>
  ) : (
    <>
      <Segment a={{ x: xmin, y: cut }} b={{ x: xmax, y: cut }} active />
      {cuts(left, depth + 1, maxDepth, xmin, xmax, ymin, cut)}
      {cuts(right, depth + 1, maxDepth, xmin, xmax, cut, ymax)}
    </>
  );
}
export function useWorkbench(
  id: Experiment,
  en: boolean,
  step: number,
  seek: (n: number) => void,
): Work {
  const t = (zh: string, eng: string) => (en ? eng : zh);
  const [q, setQ] = useState<XY>(
    id === "logistic-regression" ? { x: 1, y: 0 } : { x: 0, y: 0 },
  );
  const [k, setK] = useState(3),
    [threshold, setThreshold] = useState(0.5),
    [selected, setSelected] = useState(5);
  const [data, setData] = useState(observations),
    [points, setPoints] = useState(initialPoints);
  const [angle, setAngle] = useState(0);
  const frames = useMemo(
    () => (id === "k-means" ? clusterFrames(points, k) : []),
    [id, points, k],
  );
  const stage = (action: string, note: string, marker: string): Stage => ({
    action,
    note,
    marker,
  });
  const plot = (children: ReactNode, label: string) => (
    <Plot en={en} title={label}>
      {children}
    </Plot>
  );
  const query = (prediction?: string) => (
    <Dot
      query
      p={q}
      label="Q"
      tone={prediction ? color(prediction) : "var(--foreground)"}
      ink={prediction ? heatInk[prediction === "A" ? 0 : 5] : "var(--page)"}
      name={t("待预测点 Q，方向键移动", "Query Q, use arrow keys to move")}
      onMove={(p) => {
        setQ(p);
        seek(id === "knn" ? 1 : step || 3);
      }}
    />
  );
  if (id === "knn") {
    const { ranked, votesA, prediction } = nearest(q, k),
      votes = `A × ${votesA}　 B × ${k - votesA}`;
    return {
      plot: plot(
        <>
          {step > 0 &&
            ranked
              .slice(0, k)
              .map((p) => <Segment key={p.index} a={p} b={q} active />)}
          {neighbors.map((p, i) => (
            <LabeledDot
              p={p}
              key={i}
              name={`${i + 1} · ${p.label} (${p.x}, ${p.y})`}
            />
          ))}
          {query(step >= 1 ? prediction : undefined)}
        </>,
        t("近邻投票", "Neighbor vote"),
      ),
      control: (
        <Dial
          label={t("邻居数 k", "Neighbors k")}
          min={1}
          max={5}
          step={2}
          value={k}
          onChange={(v) => {
            setK(v);
            seek(1);
          }}
        />
      ),
      stages: [
        stage(
          t("测量距离", "Measure distances"),
          t(
            "双圈中的 Q 等待预测。先猜猜它属于哪一类。",
            "The ring marks Q. Which class would you predict?",
          ),
          "distance",
        ),
        stage(
          t(`让 ${k} 个邻居投票`, `Vote with ${k} neighbors`),
          votes + "　→　" + prediction,
          "votes",
        ),
      ],
      calculation: String.raw`\begin{aligned} Q&=(${q.x},${q.y})\\ (d_{(1)}^2,\ldots,d_{(5)}^2)&=\bigl(${ranked.map((p) => Number(fixed(p.d))).join(",")}\bigr)\\ (N_A,N_B)&=(${votesA},${k-votesA})\implies\hat y=\mathrm{${prediction}}\end{aligned}`,
      inputs: { samples: labeled(neighbors), q: [q.x, q.y], k },
      result: prediction,
    };
  }
  if (id === "linear-regression") {
    const { m, w, b, mse } = fitLine(data);
    return {
      plot: plot(
        <>
          {step >= 2 && (
            <Segment
              a={{ x: -4, y: b - 4 * w }}
              b={{ x: 4, y: b + 4 * w }}
              active
            />
          )}
          {step === 3 &&
            data.map((p, i) => (
              <Segment key={i} a={p} b={{ x: p.x, y: b + w * p.x }} dashed />
            ))}
          {data.map((p, i) => (
            <Dot
              p={p}
              key={i}
              name={t(
                `观测点 ${i + 1}，上下移动`,
                `Observation ${i + 1}, move up or down`,
              )}
              onMove={(v) => {
                setData((old) =>
                  old.map((s, j) => (j === i ? { ...s, y: v.y } : s)),
                );
                seek(3);
              }}
            />
          ))}
          {step >= 1 && (
            <Dot p={m} label="μ" tone="var(--foreground)" ink="var(--page)" />
          )}
        </>,
        t("最小二乘拟合", "Least-squares fit"),
      ),
      stages: [
        stage(
          t("观察数据", "Inspect data"),
          t(
            "每颗球是一组输入 x 和观测值 y。",
            "Each observation pairs an input x with a measured y.",
          ),
          "samples",
        ),
        stage(
          t("找到均值", "Find the mean"),
          `μ = (${fixed(m.x)}, ${fixed(m.y)})`,
          "mean",
        ),
        stage(
          t("拟合直线", "Fit the line"),
          t(
            "直线穿过均值，斜率由全部观测点共同决定。",
            "The line passes through the mean; every observation contributes to its slope.",
          ),
          "fit",
        ),
        stage(
          t("显示残差", "Show residuals"),
          `MSE = ${fixed(mse, 4)}`,
          "residual",
        ),
      ],
      calculation: String.raw`\begin{aligned}\hat y&\approx ${fixed(w,4)}x ${b<0?"-":"+"} ${fixed(Math.abs(b),4)}\\\operatorname{MSE}&\approx ${fixed(mse,4)}\end{aligned}`,
      inputs: { samples: coords(data) },
      result: `w=${fixed(w, 4)}  b=${fixed(b, 4)}  MSE=${fixed(mse, 4)}`,
    };
  }
  if (id === "logistic-regression") {
    const rounds = [0, 1, 12, 80][step] ?? 80,
      { wx, wy, b, z, prob, prediction } = fitLogistic(rounds, q, threshold);
    const level = Math.log(threshold / (1 - threshold)) - b;
    const boundary =
      rounds > 0 &&
      (Math.abs(wx) > Math.abs(wy) ? (
        <Segment
          a={{ x: (level + 4 * wy) / wx, y: -4 }}
          b={{ x: (level - 4 * wy) / wx, y: 4 }}
          active
        />
      ) : (
        <Segment
          a={{ x: -5, y: (level + 5 * wx) / wy }}
          b={{ x: 5, y: (level - 5 * wx) / wy }}
          active
        />
      ));
    return {
      plot: plot(
        <>
          {boundary}
          {classes.map((p, i) => (
            <LabeledDot key={i} p={p} />
          ))}
          {query(prediction)}
        </>,
        t("逻辑回归决策边界", "Logistic decision boundary"),
      ),
      control: (
        <Dial
          label={t("判定阈值 τ", "Threshold τ")}
          min={0.1}
          max={0.9}
          step={0.05}
          value={threshold}
          format={(v) => fixed(v)}
          onChange={(v) => {
            setThreshold(v);
            seek(step);
          }}
        />
      ),
      stages: [
        stage(
          t("初始化", "Initialize"),
          t(
            "零权重使每个位置的初始概率都是 0.50。",
            "Zero weights give every position an initial probability of 0.50.",
          ),
          "start",
        ),
        stage(
          t("更新权重", "Update weights"),
          t(
            "第一次梯度更新给出了边界的初始方向。",
            "The first gradient update establishes a boundary direction.",
          ),
          "train",
        ),
        stage(
          t("读取概率", "Read probability"),
          t(
            "经过 12 次更新，用 Q 的坐标计算它属于 B 的概率。",
            "After 12 updates, use Q’s coordinates to calculate its probability of B.",
          ),
          "prob",
        ),
        stage(
          t("应用阈值", "Apply threshold"),
          t(
            "完成 80 次更新。虚圈内 Q 的颜色随阈值判断而改变。",
            "After 80 updates, Q’s color reflects the threshold decision.",
          ),
          "predict",
        ),
      ],
      calculation: String.raw`\begin{aligned}T&=${rounds},\quad z\approx ${fixed(z,3)}\\p(B\mid Q)&\approx ${fixed(prob,4)},\quad\tau=${fixed(threshold)}\\\hat y&=\mathrm{${prediction}}\end{aligned}`,
      inputs: { samples: labeled(classes), q: [q.x, q.y], threshold, rounds },
      result: `p(B)=${fixed(prob, 4)}  ${prediction}`,
    };
  }
  if (id === "decision-tree") {
    const sample = classes[selected],
      path = traceTree(sample),
      prediction = path.at(-1)!.prediction,
      root = tree.split!;
    const route = path
      .slice(0, -1)
      .map((n) => {
        const s = n.split!;
        return s.axis + (sample[s.axis] <= s.cut ? " ≤ " : " > ") + s.cut;
      })
      .join("　→　");
    return {
      plot: (
        <div className="ml-tree-pair">
          {plot(
            <>
              {cuts(tree, 0, Math.min(2, step))}
              {classes.map((p, i) => (
                <LabeledDot
                  key={i}
                  p={p}
                  selected={selected === i}
                  name={t(`选择样本 ${i + 1}`, `Select sample ${i + 1}`)}
                  onSelect={() => {
                    setSelected(i);
                    seek(3);
                  }}
                />
              ))}
            </>,
            t("切分样本空间", "Partition of the sample space"),
          )}
          <TreeFigure en={en} path={path} step={step} />
        </div>
      ),
      stages: [
        stage(
          t("衡量混杂程度", "Measure impurity"),
          `G = ${fixed(tree.impurity, 3)}`,
          "gini",
        ),
        stage(
          t("第一次切分", "Split the root"),
          root.axis + " ≤ " + root.cut,
          "split",
        ),
        stage(
          t("展开子树", "Grow the tree"),
          t(
            "子节点继续寻找切分，直到叶子纯净或达到深度上限。",
            "Each child splits again until pure or at the depth limit.",
          ),
          "grow",
        ),
        stage(
          t("追踪样本", "Trace a sample"),
          route + "　→　" + prediction,
          "predict",
        ),
      ],
      calculation: String.raw`\begin{aligned}G(S)&\approx ${fixed(tree.impurity,4)}\\G_{\rm split}&\approx\frac{${root.left.data.length}\cdot ${fixed(root.left.impurity,3)}+${root.right.data.length}\cdot ${fixed(root.right.impurity,3)}}{${classes.length}}\approx ${fixed(root.score,4)}\\ &${route.replaceAll(" ≤ ", " \\le ").replaceAll("　→　"," \\land ")}\implies \hat y=\mathrm{${prediction}}\end{aligned}`,
      inputs: { samples: labeled(classes), q: [sample.x, sample.y] },
      result: prediction,
    };
  }
  if (id === "k-means") {
    const index = Math.min(step, frames.length - 1),
      state = frames[index],
      before = frames[index - 1];
    const result = index
      ? "J=" +
        fixed(
          sum(state.points.map((p) => distance2(p, state.centers[p.group]))),
          2,
        )
      : "—";
    const transfers =
      before && state.phase === "center"
        ? state.points.flatMap((p, i) =>
            p.group === before.points[i].group
              ? []
              : [
                  {
                    from: "point-" + i,
                    to: "center-" + p.group,
                    color: palette[p.group],
                  },
                ],
          )
        : [];
    return {
      plot: (
        <LiquidDemo step={index} frame={state} transfers={transfers}>
          <KMeansPlot
            state={state}
            english={en}
            onMove={(i, x, y) => {
              setPoints((prev) =>
                prev.map((p, j) => (j === i ? { ...p, x, y } : p)),
              );
              seek(0);
            }}
          />
        </LiquidDemo>
      ),
      control: (
        <Dial
          label={t("中心数 k", "Centers k")}
          min={2}
          max={4}
          value={k}
          onChange={(v) => {
            setK(v);
            seek(0);
          }}
        />
      ),
      stages: frames.map((f, j) =>
        j === 0
          ? stage(
              t("放置中心", "Place centers"),
              t(
                "小球还未分组，大球表示初始中心。",
                "The small dots are unassigned. The large dots are initial centers.",
              ),
              "start",
            )
          : f.phase === "center"
            ? stage(
                t("分配样本", "Assign points"),
                j === frames.length - 1
                  ? t(
                      "归属与上轮相同，聚类已稳定。",
                      "Assignments match the previous round. Clustering has stabilized.",
                    )
                  : t(
                      "每颗小球连接到距离最近的中心。",
                      "Each sample connects to the nearest center.",
                    ),
                "assign",
              )
            : stage(
                t("移动中心", "Move centers"),
                t(
                  "每个中心移到本组样本的平均位置。",
                  "Each center moves to the mean of its assigned samples.",
                ),
                "center",
              ),
      ),
      calculation: index ? String.raw`\begin{aligned}J&\approx ${result.slice(2)}\\ \boldsymbol{\mu}_A&\approx (${fixed(state.centers[0].x)},${fixed(state.centers[0].y)})\end{aligned}` : "",
      inputs: {
        samples: coords(points),
        centers: coords(centerSeeds.slice(0, k)),
        step: index,
      },
      result,
    };
  }
  const actual = step === 3 ? defaultAngle : angle,
    pc = principal(actual);
  return {
    plot: plot(
      <>
        {step >= 1 && (
          <Segment
            a={{ x: pc.m.x - 5 * pc.u.x, y: pc.m.y - 5 * pc.u.y }}
            b={{ x: pc.m.x + 5 * pc.u.x, y: pc.m.y + 5 * pc.u.y }}
            active
          />
        )}
        {step >= 2 &&
          cloud.map((p, i) => (
            <g key={i}>
              <Segment a={p} b={pc.projected[i]} dashed />
              <Dot p={pc.projected[i]} tone={heat[0]} />
            </g>
          ))}
        {cloud.map((p, i) => (
          <Dot key={i} p={p} />
        ))}
        <Dot p={pc.m} label="μ" tone="var(--foreground)" ink="var(--page)" />
      </>,
      t("主轴与点的投影", "Principal axis and projections"),
    ),
    control: (
      <Dial
        label={t("投影角度", "Axis angle")}
        min={-90}
        max={90}
        value={actual}
        format={(v) => fixed(v, 1) + "°"}
        onChange={(v) => {
          setAngle(v);
          seek(2);
        }}
      />
    ),
    stages: [
      stage(
        t("找到均值", "Find the mean"),
        t(
          "μ 标出点云的均值，投影轴将穿过这里。",
          "μ marks the mean through which the axis will pass.",
        ),
        "mean",
      ),
      stage(
        t("放置投影轴", "Place an axis"),
        t(
          "旋转方向，不改变样本之间的位置关系。",
          "Rotate the axis while keeping the observations fixed.",
        ),
        "project",
      ),
      stage(
        t("投影样本", "Project points"),
        t(
          "细线垂直于轴，紫点是原始样本的投影。",
          "Perpendicular segments connect each observation to its purple projection.",
        ),
        "variance",
      ),
      stage(
        t("对齐第一主轴", "Align to PC1"),
        t(
          "这一方向保留了最多的样本方差。",
          "This direction retains the maximum sample variance.",
        ),
        "axis",
      ),
    ],
    calculation: String.raw`\begin{aligned}\theta&\approx ${fixed(actual,2)}^\circ\\s^2&\approx ${fixed(pc.variance,4)}\\\frac{s^2}{\operatorname{tr}(\Sigma)}&\approx ${fixed(pc.ratio*100,2)}\%\end{aligned}`,
    inputs: { samples: coords(cloud), angle: actual },
    result: `s²=${fixed(pc.variance, 4)}  ${fixed(pc.ratio * 100, 2)}%`,
  };
}
