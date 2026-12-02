import { notFound } from "next/navigation";
import { additions } from "./catalog";
import Experiment from "./Experiment";
export async function lesson(module: string, id: string, en: boolean) {
  const entry = additions.find((e) => e.module === module && e.id === id);
  if (!entry) notFound();
  const data = (await import(`./generated/${entry.id}.json`)).default;
  return <Experiment key={entry.id} entry={entry} data={data} english={en} />;
}
