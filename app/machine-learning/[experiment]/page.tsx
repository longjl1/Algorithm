import { notFound } from "next/navigation";
import { experiments } from "@/lib/machine-learning/catalog";
import Reader from "../Reader";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ experiment: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { experiment } = await params;
  const entry = experiments.find((item) => item.id === experiment);
  if (!entry) notFound();
  return (
    <Reader
      key={entry.id}
      id={entry.id}
      english={(await searchParams).lang === "en"}
    />
  );
}
