import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { summaryContent } from "@/content/vi/summary";
import { ProgressProvider } from "@/lib/ProgressProvider";
import { saveProgress, type Progress } from "@/lib/progress";
import { CHAPTER_SLUGS } from "@/lib/types";
import { JourneyMap } from "./JourneyMap";
import { SummaryDiagram } from "./SummaryDiagram";
import { ViLocale } from "@/test/ViLocale";

const P = summaryContent.parts;

function memoryStorage(progress?: Progress): Storage {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  } as unknown as Storage;
  if (progress) saveProgress(progress, storage);
  return storage;
}

function renderWith(ui: React.ReactNode, progress?: Progress) {
  return render(<ProgressProvider storage={memoryStorage(progress)}>{ui}</ProgressProvider>, { wrapper: ViLocale });
}

const parts = (container: HTMLElement, slug: string) =>
  Array.from(container.querySelectorAll(`[data-chapter="${slug}"]`));

describe("SummaryDiagram", () => {
  afterEach(() => localStorage.clear());

  it("summary waits for hydration", async () => {
    saveProgress({ track: "tech", completed: ["s3", "rds"] });
    const tree = (
      <ViLocale>
        <ProgressProvider>
          <SummaryDiagram />
        </ProgressProvider>
      </ViLocale>
    );

    const html = renderToString(tree);
    expect(html).toContain('data-state="loading"');
    expect(html).not.toContain('data-lit="true"');
    for (const label of [P.loadBalancer, P.storage, P.dbPrimary, summaryContent.heading]) {
      expect(html).not.toContain(label.nontech);
      expect(html).not.toContain(label.tech);
    }

    render(tree);
    expect(await screen.findByText(summaryContent.heading.tech)).toBeInTheDocument();
    expect(screen.getByText(P.storage.tech)).toBeInTheDocument();
  });

  it("lights only completed chapters", async () => {
    const { container } = renderWith(<SummaryDiagram />, { track: "nontech", completed: ["s3", "rds"] });
    await screen.findByText(summaryContent.heading.nontech);
    for (const slug of CHAPTER_SLUGS) {
      const found = parts(container, slug);
      expect(found.length, slug).toBeGreaterThan(0);
      for (const el of found) {
        expect(el, slug).toHaveAttribute("data-lit", String(slug === "s3" || slug === "rds"));
      }
    }
  });

  it("flips the lens without changing what is lit", async () => {
    const user = userEvent.setup();
    const { container } = renderWith(<SummaryDiagram />, { track: null, completed: ["ec2"] });
    expect(await screen.findByText(P.loadBalancer.nontech)).toBeInTheDocument();

    await user.click(screen.getByRole("switch"));

    expect(await screen.findByText(P.loadBalancer.tech)).toBeInTheDocument();
    expect(screen.getByText(summaryContent.heading.tech)).toBeInTheDocument();
    for (const el of parts(container, "ec2")) expect(el).toHaveAttribute("data-lit", "true");
    for (const el of parts(container, "az")) expect(el).toHaveAttribute("data-lit", "false");
  });

  it("shows the hosting line from content", async () => {
    renderWith(<SummaryDiagram />);
    expect(await screen.findByText(summaryContent.hostingLine)).toBeInTheDocument();
  });

  it("all done shows the congratulation line", async () => {
    const { unmount } = renderWith(<SummaryDiagram />, { track: "tech", completed: [...CHAPTER_SLUGS] });
    expect(await screen.findByText(summaryContent.congrats.tech)).toBeInTheDocument();
    unmount();

    renderWith(<SummaryDiagram />, { track: "tech", completed: CHAPTER_SLUGS.filter((s) => s !== "az") });
    await screen.findByText(summaryContent.heading.tech);
    expect(screen.queryByText(summaryContent.congrats.tech)).toBeNull();
  });

  it("journey links to the summary", async () => {
    const { unmount } = renderWith(<JourneyMap />, { track: "nontech", completed: ["cloud"] });
    const link = await screen.findByRole("link", { name: summaryContent.journeyLink });
    expect(link).toHaveAttribute("href", expect.stringMatching(/^\/vi\/summary\/?$/));
    expect(link).toHaveAttribute("data-emphasis", "false");
    unmount();

    renderWith(<JourneyMap />, { track: "nontech", completed: [...CHAPTER_SLUGS] });
    expect(await screen.findByRole("link", { name: summaryContent.journeyLink })).toHaveAttribute(
      "data-emphasis",
      "true",
    );
  });
});
