import { notFound } from "next/navigation";
import Index from "../ai/Index";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ module: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { module: id } = await params;
  if (id !== "deep-learning" && id !== "reinforcement-learning") notFound();
  return <Index moduleId={id} english={(await searchParams).lang === "en"} />;
}
