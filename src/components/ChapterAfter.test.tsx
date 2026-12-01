import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { bundles } from "@/content";
import type { Locale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ProgressProvider } from "@/lib/ProgressProvider";
import type { ChapterSlug } from "@/lib/types";
import { ChapterAfter } from "./ChapterAfter";

function renderAfter(locale: Locale, slug: ChapterSlug) {
  const quiz = bundles[locale][slug].quiz;
  render(
    <LocaleProvider locale={locale}>
      <ProgressProvider storage={null}>
        <ChapterAfter slug={slug} lens="nontech" quiz={quiz} sources={[]} />
      </ProgressProvider>
    </LocaleProvider>,
  );
  return () => {
    for (const q of quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole("button", { name: correct.label.nontech }));
    }
  };
}

const title = (locale: Locale, slug: ChapterSlug) => bundles[locale].chapters.find((c) => c.slug === slug)!.title.nontech;

describe("ChapterAfter", () => {
  it.each([
    ["vi", "/vi/chapters/s3/", "/vi/journey/"],
    ["en", "/chapters/s3/", "/journey/"],
  ] as const)("sends a finished middle chapter on to the next one in %s", (locale, nextHref, journeyHref) => {
    const answerAll = renderAfter(locale, "ec2");
    const { chapter } = bundles[locale].site;
    const label = chapter.nextChapter(3, title(locale, "s3"));
    expect(screen.queryByRole("link", { name: label })).not.toBeInTheDocument();
    answerAll();
    expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", nextHref);
    expect(screen.getByRole("link", { name: chapter.backToJourney })).toHaveAttribute("href", journeyHref);
  });

  it.each([
    ["vi", "Chương tiếp theo: 03 · Kho gửi đồ không đáy"],
    ["en", "Next chapter: 03 · A storage room that never fills up"],
  ] as const)("names the next chapter by order and title in %s", (locale, label) => {
    expect(bundles[locale].site.chapter.nextChapter(3, title(locale, "s3"))).toBe(label);
  });

  it.each([
    ["vi", "/vi/summary/", "Xem sơ đồ tổng kết"],
    ["en", "/summary/", "See the summary"],
  ] as const)("sends the last chapter to the summary in %s", (locale, href, label) => {
    const answerAll = renderAfter(locale, "az");
    answerAll();
    expect(bundles[locale].site.chapter.toSummary).toBe(label);
    expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
  });

  it.each([
    ["vi", "Trả lời đúng các câu dưới đây để hoàn thành chương."],
    ["en", "Answer the questions below to finish the chapter."],
  ] as const)("asks for the quiz until it is answered in %s", (locale, prompt) => {
    const answerAll = renderAfter(locale, "ec2");
    expect(screen.getByText(prompt)).toBeInTheDocument();
    answerAll();
    expect(screen.queryByText(prompt)).not.toBeInTheDocument();
  });
});
