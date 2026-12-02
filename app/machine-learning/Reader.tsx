"use client";
import { LabReader, useSession } from "../ai/Reader";
import { experiments, type Experiment } from "@/lib/machine-learning/catalog";
import { programs } from "@/lib/machine-learning/programs";
import { directory } from "../ai/catalog";
import { useWorkbench } from "./Workbench";
export default function Reader({
  id,
  english,
}: {
  id: Experiment;
  english: boolean;
}) {
  const session = useSession(english),
    entry = experiments.find((e) => e.id === id)!;
  const work = useWorkbench(id, session.en, session.step, session.seek);
  return (
    <LabReader
      session={session}
      work={work}
      entry={entry}
      experiments={directory("machine-learning")}
      moduleId="machine-learning"
      program={programs[id]}
      sources={[
        {
          url: "https://www.statlearning.com/",
          label: "James et al., ISLP (2023) · " + entry.chapter,
        },
      ]}
    />
  );
}
