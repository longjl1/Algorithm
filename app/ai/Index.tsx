"use client";
import Sketch from "../machine-learning/Sketch";
import { experiments } from "@/lib/machine-learning/catalog";
import Link from "next/link";
import {
  ArrowUpRight,
  BrainCircuit,
  ChartScatter,
  Route,
  Split,
  Grid2x2,
  GitFork,
  Waypoints,
  ChartNoAxesColumn,
} from "lucide-react";
import { modules, directory, type ModuleId } from "./catalog";
import { Header, useLanguage } from "../general/Chrome";
export default function Index({
  moduleId,
  english,
}: {
  moduleId: ModuleId;
  english: boolean;
}) {
  const { en, i, toggle } = useLanguage(english),
    list = directory(moduleId),
    first = list[0];
  const Cover =
    moduleId === "deep-learning"
      ? BrainCircuit
      : moduleId === "reinforcement-learning"
        ? Route
        : ChartScatter;
  const href = (id: string) =>
    "/" + moduleId + "/" + id + "?lang=" + (en ? "en" : "zh") + "#demo";
  const groups = Array.from(new Set(list.map((e) => e.category[0])));
  return (
    <div className="academy">
      <Header en={en} toggle={toggle} />
      <main className="index-main ml-index">
        <div className="index-title">
          <div>
            <small>{en ? "EXPERIMENT INDEX" : "实验目录"}</small>
            <h1>{modules[moduleId][i]}</h1>
            <p>
              {list.length}
              {en ? " experiments" : " 个实验"}
            </p>
          </div>
          {moduleId === "machine-learning" ? (
            <div className="ml-cover">
              <Sketch kind="knn" />
            </div>
          ) : (
            <Cover className="ai-cover" aria-hidden="true" />
          )}
        </div>
        <div className="index-actions">
          <Link className="start-link" href={href(first.id)}>
            {en ? "Start with " : "从"}
            {first.id === "knn" ? " KNN" : first.name[i]}
            {en ? "" : "开始"} <ArrowUpRight size={16} />
          </Link>
        </div>
        {groups.map((g, j) => {
          const entries = list.filter((e) => e.category[0] === g);
          const Icon = [Waypoints, ChartNoAxesColumn, Split, Grid2x2, GitFork][
            j % 5
          ];
          return (
            <section className="part ml-part" key={g}>
              <h2>{entries[0].category[i]}</h2>
              <div>
                {entries.map((e) => {
                  const legacy = experiments.find((v) => v.id === e.id);
                  return (
                    <Link className="ml-entry" key={e.id} href={href(e.id)}>
                      {legacy ? (
                        <Sketch kind={legacy.id} />
                      ) : (
                        <Icon
                          size={26}
                          color={"var(--heat-" + (j % 7) + ")"}
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        <strong>{e.name[i]}</strong>
                        <small>{e.question[i]}</small>
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
