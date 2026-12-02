import "../ai/scene.css";
import "../lab.css";
import "../general/course.css";
import "./ml.css";

export const metadata = {
  title: "Machine Learning · Algorithm Studios",
  description:
    "十二个可直接操作的机器学习实验，探索近邻、回归、决策树、聚类与降维。",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
