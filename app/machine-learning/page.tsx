import Index from "../ai/Index";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  return (
    <Index
      moduleId="machine-learning"
      english={(await searchParams).lang === "en"}
    />
  );
}
