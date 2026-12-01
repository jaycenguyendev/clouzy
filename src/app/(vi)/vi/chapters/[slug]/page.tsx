import { notFound } from "next/navigation";
import { ChapterView } from "@/views/ChapterView";
import { chapterParams, findChapter, routeMetadata } from "@/views/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return chapterParams("vi");
}

export async function generateMetadata({ params }: PageProps<"/vi/chapters/[slug]">) {
  const { slug } = await params;
  return routeMetadata("vi", { view: "chapter", slug });
}

export default async function ChapterPage({ params }: PageProps<"/vi/chapters/[slug]">) {
  const { slug } = await params;
  const chapter = findChapter("vi", slug);
  if (!chapter) notFound();
  return <ChapterView slug={chapter.slug} />;
}
