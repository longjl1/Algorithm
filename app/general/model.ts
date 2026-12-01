import catalogue from "./generated/catalogue.json";

export const lessons = catalogue;
export type Entry = (typeof catalogue)[number];
export type GraphScene = {
  nodes: {
    id: string;
    label: string;
    x: number;
    y: number;
    detail: string;
    color: string;
    state: string;
  }[];
  edges: { u: string; v: string; label: string; state: string }[];
  companion?: GraphScene;
  directed: boolean;
  caption: string[];
};
export type Course = Entry & {
  explanation: string[];
  formula: string;
  complexity: { bound: string; note: string[] };
  symbols: string[];
  source: string;
  frames: {
    line: number;
    highlight: number[];
    values: string[];
    graph?: GraphScene;
  }[];
};
export const chapters = [
  "算法的作用|The role of algorithms",
  "算法入门|Getting started",
  "运行时间|Characterizing running times",
  "分治|Divide and conquer",
  "概率分析与随机化|Probabilistic analysis",
  "堆排序|Heapsort",
  "快速排序|Quicksort",
  "线性时间排序|Sorting in linear time",
  "中位数与顺序统计|Order statistics",
  "基本数据结构|Elementary data structures",
  "散列表|Hash tables",
  "二叉搜索树|Binary search trees",
  "红黑树|Red-black trees",
  "动态规划|Dynamic programming",
  "贪心算法|Greedy algorithms",
  "摊还分析|Amortized analysis",
  "扩张数据结构|Augmenting data structures",
  "B 树|B-trees",
  "不相交集合|Disjoint sets",
  "基本图算法|Elementary graph algorithms",
  "最小生成树|Minimum spanning trees",
  "单源最短路径|Single-source shortest paths",
  "全点对最短路径|All-pairs shortest paths",
  "最大流|Maximum flow",
  "二分图匹配|Bipartite matching",
  "并行算法|Parallel algorithms",
  "在线算法|Online algorithms",
  "矩阵运算|Matrix operations",
  "线性规划|Linear programming",
  "多项式与 FFT|Polynomials and the FFT",
  "数论算法|Number-theoretic algorithms",
  "字符串匹配|String matching",
  "机器学习算法|Machine-learning algorithms",
  "NP 完全性|NP-completeness",
  "近似算法|Approximation algorithms",
];
export const parts = [
  [1, 5, "基础", "Foundations"],
  [6, 9, "排序与顺序统计", "Sorting and order statistics"],
  [10, 13, "数据结构", "Data structures"],
  [14, 16, "设计与分析方法", "Design and analysis"],
  [17, 19, "高级数据结构", "Advanced data structures"],
  [20, 25, "图算法", "Graph algorithms"],
  [26, 35, "专题", "Selected topics"],
] as const;
export const book =
  "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/";
export const sectionIds = ["demo", "explanation", "formula", "code"];
export const names = [
  ["演示", "算法讲解", "公式", "代码"],
  ["Demo", "Explanation", "Formula", "Code"],
];
export const appendix = [
  [
    "求和",
    "Summations",
    "1 + 2 + ⋯ + n = n(n+1)/2",
    "首尾配对，每对之和为 n+1。四次递增操作共需 1+2+3+4=10 步。",
    "Pair the first term with the last. Four growing operations take 1+2+3+4=10 steps.",
  ],
  [
    "集合与关系",
    "Sets and relations",
    "A ∩ B = {x ∣ x ∈ A ∧ x ∈ B}",
    "交集只留下同时属于两个集合的元素。图的边集合是一种顶点之间的关系。",
    "Intersection keeps shared elements. The edges of a graph define a relation between vertices.",
  ],
  [
    "计数与概率",
    "Counting and probability",
    "E[X] = Σₓ x · P(X=x)",
    "把每个结果按概率加权。公平骰子的期望点数为 3.5。",
    "Weight each outcome by its probability. A fair die has expected value 3.5.",
  ],
  [
    "矩阵",
    "Matrices",
    "Cᵢⱼ = Σₖ AᵢₖBₖⱼ",
    "左矩阵的一行乘右矩阵的一列，再相加。内侧两个维度必须相等。",
    "Pair a row of the left matrix with a column of the right and sum the products. Inner dimensions must match.",
  ],
];
