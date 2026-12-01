import { redirect } from "next/navigation";
import Laboratory from "./Laboratory";
import "./lab.css";

type Query = Record<string, string | string[] | undefined>;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const { experiment, lang } = await searchParams;
  if (experiment === "sort")
    redirect("/general/2.1?lang=" + (lang === "en" ? "en" : "zh") + "#demo");
  const initialExperiment =
    experiment === "xor" || experiment === "bandit" ? experiment : "kmeans";
  return (
    <Laboratory
      initialExperiment={initialExperiment}
      initialLanguage={lang === "en" ? "en" : "zh"}
    />
  );
}
