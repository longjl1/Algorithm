import { notFound } from "next/navigation";
import { lessons, type Course } from "../model";
import Reader from "../Reader";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lesson: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lesson } = await params;
  if (!lessons.some((l) => l.slug === lesson)) notFound();
  const course: Course = (await import(`../generated/${lesson}.json`)).default;
  return (
    <Reader
      key={lesson}
      course={course}
      english={(await searchParams).lang === "en"}
    />
  );
}
