import { notFound } from "next/navigation";
import { bundles } from "@/content";
import { ChapterView } from "./ChapterView";

export const dynamicParams = false;

const { chapters } = bundles.vi;

export function generateStaticParams() {
  return chapters.filter((c) => c.available).map((c) => ({ slug: c.slug }));
}

export default async function ChapterPage({ params }: PageProps<"/chapters/[slug]">) {
  const { slug } = await params;
  const chapter = chapters.find((c) => c.slug === slug && c.available);
  if (!chapter) notFound();
  return <ChapterView slug={chapter.slug} />;
}
