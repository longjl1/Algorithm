export type Pair = readonly [string, string];
export type Experiment =
  | "knn"
  | "linear-regression"
  | "logistic-regression"
  | "decision-tree"
  | "k-means"
  | "pca";
type Entry = {
  id: Experiment;
  name: Pair;
  question: Pair;
  category: Pair;
  hint: Pair;
  explanation: Pair;
  equation: string;
  symbols: Pair;
  complexity: Pair;
  chapter: number;
};

const classification: Pair = ["判断类别", "Classification"];
export const experiments: Entry[] = [
  {
    id: "knn",
    name: ["K 近邻分类（KNN）", "K-nearest neighbors (KNN)"],
    question: ["这颗球属于哪一类？", "Which class does this point belong to?"],
    category: classification,
    hint: [
      "移动 Q，或者把邻居数从 3 改成 5。",
      "Move Q, or change the neighbor count from 3 to 5.",
    ],
    explanation: [
      "每个邻居各投一票。最近的一颗球可以持少数意见；改变邻居数，即使 Q 留在原地，预测也可能翻转。距离相同时，我们先选编号较小的样本。",
      "Each neighbor casts one vote. The closest point can be in the minority. Changing the neighborhood can flip the result even when Q stays still. Equal distances are resolved by sample number.",
    ],
    equation: "d_i^2=(x_i-x_Q)^2+(y_i-y_Q)^2",
    symbols: [
      "\\(d_i^2\\) 是第 i 个样本到 Q 的距离平方。取最近的 k 个，数一数 A、B 各有几票。",
      "\\(d_i^2\\) is the squared distance from sample i to Q. Count the A and B votes among the first k samples in distance order.",
    ],
    complexity: [
      "保存 n 个 d 维样本耗时 \\(O(nd)\\)。单次预测计算距离并完整排序，耗时 \\(O(nd + n \\log n)\\)。",
      "Storing n samples with d features takes \\(O(nd)\\) time. Scoring one query with a full sort takes \\(O(nd + n \\log n)\\).",
    ],
    chapter: 4,
  },
  {
    id: "linear-regression",
    name: ["线性回归", "Linear regression"],
    question: [
      "移动一个点，哪条直线最合适？",
      "How does one observation tilt the fitted line?",
    ],
    category: ["预测数值", "Regression"],
    hint: [
      "上下拖动观测点，比较直线和误差的变化。",
      "Drag an observation vertically to change the fit and compare the errors.",
    ],
    explanation: [
      "每条竖线连接一次观测和对应的预测。把这些长度平方再相加，就能比较不同直线。最小二乘直线经过样本均值，并使这组数据的误差平方和最小。",
      "Each vertical segment connects an observation to its fitted value. Squaring and summing the lengths lets us compare lines. The least-squares line passes through the sample mean and minimizes that sum.",
    ],
    equation: "\\begin{aligned}\\hat y_i&=b+wx_i\\\\ \\operatorname{MSE}&=\\frac1n\\sum_{i=1}^n(y_i-\\hat y_i)^2\\end{aligned}",
    symbols: [
      "w 是斜率，b 是截距。每条竖线的有向长度是残差 \\(y_i-\\hat y_i\\)。",
      "w is the slope and b is the intercept. Each signed vertical gap is the residual \\(y_i-\\hat y_i\\).",
    ],
    complexity: [
      "单特征闭式拟合扫描 n 个点，耗时 \\(O(n)\\)。单次预测 \\(O(1)\\)。",
      "The closed-form fit for one feature takes \\(O(n)\\) time for n points. One prediction takes \\(O(1)\\).",
    ],
    chapter: 3,
  },
  {
    id: "logistic-regression",
    name: ["逻辑回归", "Logistic regression"],
    question: [
      "概率多高才算 B 类？",
      "How much probability is enough for class B?",
    ],
    category: classification,
    hint: [
      "移动 Q 看概率，改变阈值看决策边界。",
      "Move Q to change its probability. Adjust the threshold to move the decision boundary.",
    ],
    explanation: [
      "从零权重开始，每次更新都用带标签样本的预测误差调整权重。训练后，Q 的位置决定概率。提高阈值会缩小判作 B 类的区域，同一位置的概率仍然相同。",
      "Starting at zero weights, each update adjusts the weights using prediction errors on the labeled samples. After fitting, the position of Q determines its probability. Raising the threshold shrinks the region assigned to B while its probability at Q stays fixed.",
    ],
    equation: "\\begin{aligned}z&=w_1 x+w_2 y+b\\\\p(B\\mid x,y)&=\\frac{1}{1+\\exp(-z)}\\end{aligned}",
    symbols: [
      "\\(w_1\\)、\\(w_2\\) 是两个特征的权重，b 是截距。\\(p(B)\\ge\\tau\\) 时判为 B。",
      "\\(w_1\\) and \\(w_2\\) weight the two features; b is the intercept. Predict B when \\(p(B)\\ge\\tau\\).",
    ],
    complexity: [
      "全批量梯度下降 T 轮，n 个样本、d 个特征的拟合耗时 \\(O(Tnd)\\)，单次预测 \\(O(d)\\)。",
      "T full gradient updates on n samples with d features take \\(O(Tnd)\\) time. One prediction takes \\(O(d)\\).",
    ],
    chapter: 4,
  },
  {
    id: "decision-tree",
    name: ["决策树 · CART", "Decision tree · CART"],
    question: [
      "两个问题能把这些点分开吗？",
      "Can two questions separate these points?",
    ],
    category: classification,
    hint: [
      "选择一颗样本球，沿树枝追踪它的判断路径。",
      "Select a sample and trace its decisions from the root to a leaf.",
    ],
    explanation: [
      "对每个候选切分，先计算左右两组的类别混杂程度，再按样本数加权。选择使加权不纯度最小的切分，最多向下生长两层。查询样本时，每到一个节点只需回答一次大小比较。",
      "For each candidate split, measure the class impurity in its two children and weight each by its sample count. Grow the split with the lowest weighted impurity, up to depth two. Predicting a sample needs just one comparison at each visited internal node.",
    ],
    equation: "\\begin{aligned}G(S)&=1-\\sum_{c\\in\\{A,B\\}}p_c^2\\\\ G_{\\rm split}&=\\frac{n_LG_L+n_RG_R}{n_L+n_R}\\end{aligned}",
    symbols: [
      "\\(p_c\\) 是节点中类别 c 的比例。\\(n_L\\) 和 \\(n_R\\) 分别是左右子节点的样本数。",
      "\\(p_c\\) is the fraction of class c in a node. \\(n_L\\) and \\(n_R\\) are the sample counts in the two children.",
    ],
    complexity: [
      "本例逐一枚举阈值并重新扫描样本。n 个样本、d 个特征、树高 h，训练上界 \\(O(hdn^2)\\)，单次预测 \\(O(h)\\)。",
      "This implementation rescans samples at each candidate threshold. With n samples, d features and tree height h, fitting is bounded by \\(O(hdn^2)\\). One prediction takes \\(O(h)\\).",
    ],
    chapter: 8,
  },
  {
    id: "k-means",
    name: ["K-Means 聚类", "K-Means clustering"],
    question: [
      "没有标签，点会怎样分组？",
      "Which points belong together without labels?",
    ],
    category: ["发现分组", "Clustering"],
    hint: [
      "拖动样本或改变中心数，再观察分组和中心更新。",
      "Move a sample or change the center count, then follow assignments and center updates.",
    ],
    explanation: [
      "固定中心，把每个样本分给最近的中心。固定分组，把中心移到组内均值。交替进行，直到归属稳定。大球是中心，小球是样本；同一组使用同一个字母。",
      "With centers fixed, assign each sample to its nearest center. With assignments fixed, move each center to its group mean. Alternate until assignments stabilize. Large dots are centers and small dots are samples; their letters identify the groups.",
    ],
    equation: "J=\\sum_{i=1}^n\\left\\lVert\\boldsymbol{x}_i-\\boldsymbol{\\mu}_{g_i}\\right\\rVert_2^2",
    symbols: [
      "\\(\\boldsymbol{x}_i\\) 是样本，\\(g_i\\) 是它的组别，\\(\\boldsymbol{\\mu}_{g_i}\\) 是该组中心。J 加总所有组内距离平方。空组保留原中心。",
      "\\(\\boldsymbol{x}_i\\) is a sample, \\(g_i\\) its assigned group and \\(\\boldsymbol{\\mu}_{g_i}\\) that group’s center. J sums squared within-group distances. Empty groups retain their previous center.",
    ],
    complexity: [
      "n 个 d 维样本、k 个中心，I 轮分配及中心更新耗时 \\(O(Inkd)\\)。新样本寻找最近中心耗时 \\(O(kd)\\)。",
      "For n samples, d features and k centers, I rounds take \\(O(Inkd)\\). Assigning a new sample takes \\(O(kd)\\).",
    ],
    chapter: 12,
  },
  {
    id: "pca",
    name: ["主成分分析", "Principal component analysis"],
    question: [
      "压成一条线后，还能留下多少差异？",
      "How much variation survives in one dimension?",
    ],
    category: ["压缩数据", "Dimension reduction"],
    hint: [
      "旋转投影轴，再与第一主成分的方向比较。",
      "Rotate the projection axis and compare it to the first principal component.",
    ],
    explanation: [
      "把原点移到点云均值。将所有点垂直投影到一条穿过均值的轴，观察投影有多分散。第一主成分就是使投影方差最大的方向；把这根轴掉转 180° 得到相同方差。",
      "Center the cloud at its mean. Project every point perpendicularly onto an axis through the mean and measure the spread. The first principal component maximizes that variance. Reversing the axis by 180° preserves the same variance.",
    ],
    equation: "\\begin{aligned}t_i&=(\\boldsymbol{x}_i-\\boldsymbol{\\mu})^\\mathsf{T}\\boldsymbol{u}\\\\s^2&=\\frac1{n-1}\\sum_{i=1}^n t_i^2\\end{aligned}",
    symbols: [
      "\\(\\boldsymbol{\\mu}\\) 是样本均值，u 是轴的单位向量，\\(t_i\\) 是有符号投影。投影方差除以两个原始特征的方差之和即保留比例。",
      "\\(\\boldsymbol{\\mu}\\) is the mean, u the axis unit vector and \\(t_i\\) the signed projection. Divide the projected variance by the sum of both original feature variances to get the retained fraction.",
    ],
    complexity: [
      "本实验固定二维。计算协方差并解析求主轴耗时 \\(O(n)\\)，投影一个新样本 \\(O(1)\\)。",
      "In this two-dimensional experiment, forming the covariance and solving analytically for the principal axis takes \\(O(n)\\). Projecting one new point takes \\(O(1)\\).",
    ],
    chapter: 12,
  },
];
export function experimentLink(id: Experiment, en: boolean) {
  return "/machine-learning/" + id + "?lang=" + (en ? "en" : "zh") + "#demo";
}
