import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { bundles } from "@/content";
import type { Locale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ChapterFrame } from "./ChapterFrame";

function renderFrame(locale: Locale, lens: "nontech" | "tech" = "nontech") {
  return render(
    <LocaleProvider locale={locale}>
      <ChapterFrame slug="scaling" lens={lens} onLensChange={() => {}} stepText="step">
        <div />
      </ChapterFrame>
    </LocaleProvider>,
  );
}

describe("ChapterFrame", () => {
  it.each([
    ["vi", "Chương 05"],
    ["en", "Chapter 05"],
  ] as const)("shows the chapter eyebrow from the chapter order in %s", (locale, eyebrow) => {
    renderFrame(locale);
    expect(screen.getByText(eyebrow)).toBeInTheDocument();
  });

  it.each(["vi", "en"] as const)("shows the chapter title for the current lens as the heading in %s", (locale) => {
    const meta = bundles[locale].chapters.find((c) => c.slug === "scaling")!;
    const { rerender } = renderFrame(locale);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(meta.title.nontech);
    rerender(
      <LocaleProvider locale={locale}>
        <ChapterFrame slug="scaling" lens="tech" onLensChange={() => {}} stepText="step">
          <div />
        </ChapterFrame>
      </LocaleProvider>,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(meta.title.tech);
  });

  it("sets the accent phrase of the title in italics", () => {
    const meta = bundles.en.chapters.find((c) => c.slug === "scaling")!;
    renderFrame("en");
    const accent = screen.getByRole("heading", { level: 1 }).querySelector("em");
    expect(accent).toHaveTextContent(meta.titleAccent!.nontech);
  });
});
