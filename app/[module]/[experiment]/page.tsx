import { lesson } from "../../ai/Lesson";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ module: string; experiment: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { module, experiment } = await params;
  return lesson(module, experiment, (await searchParams).lang === "en");
}
