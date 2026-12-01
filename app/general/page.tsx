import Index from "./Index";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  return <Index english={(await searchParams).lang === "en"} />;
}
