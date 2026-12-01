import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { ChapterMeta } from "@/content/types";
import { chapters } from "@/content/vi/chapters";
import { siteContent } from "@/content/vi/site";
import { ProgressProvider } from "@/lib/ProgressProvider";
import { saveProgress, type Progress } from "@/lib/progress";
import { JourneyMap } from "./JourneyMap";
import { ViLocale } from "@/test/ViLocale";

async function renderMap(progress?: Progress, list?: ChapterMeta[]) {
  const { saveProgress } = await import("@/lib/progress");
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  } as unknown as Storage;
  if (progress) saveProgress(progress, storage);
  return render(
    <ProgressProvider storage={storage}>
      <JourneyMap chapters={list} />
    </ProgressProvider>,
    { wrapper: ViLocale },
  );
}

const stopFor = (slug: string) => {
  const index = chapters.findIndex((c) => c.slug === slug);
  return screen.getAllByRole("listitem")[index];
};

describe("JourneyMap", () => {
  it("renders 6 stops in chapter order", async () => {
    await renderMap();
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(stopFor("scaling")).toHaveTextContent(chapters[4].title.nontech);
  });

  it("marks completed stops as done", async () => {
    await renderMap({ track: "nontech", completed: ["scaling"] });
    expect(stopFor("scaling")).toHaveAttribute("data-state", "done");
    expect(stopFor("ec2")).not.toHaveAttribute("data-state", "done");
  });

  it("links every available stop", async () => {
    await renderMap();
    for (const chapter of chapters) {
      expect(within(stopFor(chapter.slug)).getByRole("link")).toHaveAttribute(
        "href",
        expect.stringMatching(new RegExp(`^/vi/chapters/${chapter.slug}/?$`)),
      );
      expect(stopFor(chapter.slug)).not.toHaveTextContent(siteContent.journey.comingSoon);
    }
  });

  it("leaves an unavailable stop as plain text marked coming soon", async () => {
    await renderMap(undefined, chapters.map((c) => (c.slug === "az" ? { ...c, available: false } : c)));
    expect(within(stopFor("az")).queryByRole("link")).toBeNull();
    expect(stopFor("az")).toHaveTextContent(siteContent.journey.comingSoon);
    expect(stopFor("az")).toHaveAttribute("data-state", "locked");
    expect(within(stopFor("rds")).getByRole("link")).toBeInTheDocument();
  });

  it("uses the saved track's lens for titles", async () => {
    await renderMap({ track: "tech", completed: [] });
    expect(stopFor("scaling")).toHaveTextContent(chapters[4].title.tech);
  });

  describe("before hydration", () => {
    afterEach(() => localStorage.clear());

    it("journey waits for hydration", async () => {
      saveProgress({ track: "tech", completed: ["scaling"] });
      const tree = (
        <ViLocale>
          <ProgressProvider>
            <JourneyMap />
          </ProgressProvider>
        </ViLocale>
      );

      const html = renderToString(tree);
      expect(html).not.toContain('data-state="done"');
      for (const chapter of chapters) {
        expect(html).not.toContain(chapter.title.nontech);
        expect(html).not.toContain(chapter.title.tech);
      }

      render(tree);
      expect(await screen.findByText(chapters[4].title.tech)).toBeInTheDocument();
      expect(stopFor("scaling")).toHaveAttribute("data-state", "done");
    });
  });
});
