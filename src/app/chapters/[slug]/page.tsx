import { notFound } from "next/navigation";
import { chapters } from "@/content/vi/chapters";
import { ChapterView } from "./ChapterView";

export const dynamicParams = false;

export function generateStaticParams() {
  return chapters.filter((c) => c.available).map((c) => ({ slug: c.slug }));
}

export default async function ChapterPage({ params }: PageProps<"/chapters/[slug]">) {
  const { slug } = await params;
  if (!chapters.some((c) => c.slug === slug && c.available)) notFound();
  return <ChapterView />;
}
