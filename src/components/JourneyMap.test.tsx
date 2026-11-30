import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { chapters } from "@/content/vi/chapters";
import { siteContent } from "@/content/vi/site";
import { ProgressProvider } from "@/lib/ProgressProvider";
import type { Progress } from "@/lib/progress";
import { JourneyMap } from "./JourneyMap";

async function renderMap(progress?: Progress) {
  const { saveProgress } = await import("@/lib/progress");
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  } as unknown as Storage;
  if (progress) saveProgress(progress, storage);
  return render(
    <ProgressProvider storage={storage}>
      <JourneyMap />
    </ProgressProvider>,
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

  it("links available stops and leaves unavailable ones as plain text", async () => {
    await renderMap();
    expect(within(stopFor("scaling")).getByRole("link")).toHaveAttribute("href", expect.stringMatching(/^\/chapters\/scaling\/?$/));
    expect(within(stopFor("ec2")).queryByRole("link")).toBeNull();
    expect(stopFor("ec2")).toHaveTextContent(siteContent.journey.comingSoon);
  });

  it("uses the saved track's lens for titles", async () => {
    await renderMap({ track: "tech", completed: [] });
    expect(stopFor("scaling")).toHaveTextContent(chapters[4].title.tech);
  });
});
