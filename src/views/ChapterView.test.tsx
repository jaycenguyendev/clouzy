import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { siteContent } from "@/content/vi/site";
import { ProgressProvider } from "@/lib/ProgressProvider";
import { ChapterView } from "./ChapterView";
import * as enPage from "@/app/(en)/chapters/[slug]/page";
import * as viPage from "@/app/(vi)/vi/chapters/[slug]/page";
import { ViLocale } from "@/test/ViLocale";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/chapters/scaling/" }));

describe("chapter route", () => {
  it.each([
    ["en", enPage],
    ["vi", viPage],
  ])("generateStaticParams returns only the available chapters in the %s tree", (_, page) => {
    expect(page.generateStaticParams()).toEqual([{ slug: "cloud" }, { slug: "ec2" }, { slug: "s3" }, { slug: "rds" }, { slug: "scaling" }, { slug: "az" }]);
    expect(page.dynamicParams).toBe(false);
  });

  it("chapter without track defaults to nontech", async () => {
    render(
      <ProgressProvider storage={null}>
        <ChapterView slug="scaling" />
      </ProgressProvider>,
      { wrapper: ViLocale },
    );
    const toggle = await screen.findByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("link", { name: siteContent.chapter.chooseTrack })).toHaveAttribute("href", "/vi/");
  });

  it("starts in the saved track's lens", async () => {
    const data = new Map<string, string>();
    const { saveProgress } = await import("@/lib/progress");
    const storage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    } as unknown as Storage;
    saveProgress({ track: "tech", completed: [] }, storage);
    render(
      <ProgressProvider storage={storage}>
        <ChapterView slug="scaling" />
      </ProgressProvider>,
      { wrapper: ViLocale },
    );
    expect(await screen.findByRole("switch")).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByRole("link", { name: siteContent.chapter.chooseTrack })).toBeNull();
  });
});
