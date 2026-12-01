import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { bundles } from "@/content";
import type { Locale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ChapterFrame } from "./ChapterFrame";

const PROGRESS = { completed: 1, total: 3 };

function renderFrame(
  locale: Locale,
  lens: "nontech" | "tech" = "nontech",
  progress: { completed: number; total: number } = PROGRESS,
) {
  return render(
    <LocaleProvider locale={locale}>
      <ChapterFrame slug="scaling" lens={lens} onLensChange={() => {}} stepText="step" progress={progress}>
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
        <ChapterFrame slug="scaling" lens="tech" onLensChange={() => {}} stepText="step" progress={PROGRESS}>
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

  it.each([
    ["vi", "Bước 2/3"],
    ["en", "Step 2 of 3"],
  ] as const)("shows which step the learner is on in %s", (locale, text) => {
    renderFrame(locale);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("marks finished steps filled, the current one as a ring and the rest hollow", () => {
    const { container } = renderFrame("en");
    const dots = [...container.querySelectorAll("[data-step-dot]")].map((d) => d.getAttribute("data-state"));
    expect(dots).toEqual(["done", "current", "upcoming"]);
  });

  it("fills every dot and shows the last step once the chapter is done", () => {
    const { container } = renderFrame("en", "nontech", { completed: 3, total: 3 });
    expect(screen.getByText("Step 3 of 3")).toBeInTheDocument();
    const dots = [...container.querySelectorAll("[data-step-dot]")].map((d) => d.getAttribute("data-state"));
    expect(dots).toEqual(["done", "done", "done"]);
  });

  it("shows the inline step indicator at a readable size until the wide-screen rail takes over", () => {
    renderFrame("en");
    const indicator = screen.getByText("Step 2 of 3").parentElement!;
    expect(indicator).toHaveClass("text-sm", "xl:hidden");
    expect(indicator).not.toHaveClass("text-xs");
  });

  it("draws step dots twice as big with a visible ring on the current one", () => {
    const { container } = renderFrame("en");
    const dots = [...container.querySelectorAll("[data-step-dot]")];
    for (const dot of dots) {
      expect(dot).toHaveClass("size-4");
      expect(dot).not.toHaveClass("size-2");
    }
    const current = dots.find((d) => d.getAttribute("data-state") === "current")!;
    expect(current).toHaveClass("ring-2", "ring-glow", "ring-offset-2");
  });
});
