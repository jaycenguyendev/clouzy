import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ChapterProgress } from "@/lib/chapterProgress";
import type { Locale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ProgressRail } from "./ProgressRail";

const GOALS = ["Drag the crowd down", "Add a kitchen", "Turn on auto-add"];
const FORWARD = { href: "/chapters/az/", label: "Next chapter: 06 · Spread out" };

function renderRail({
  locale = "en",
  completed,
  chapterDone = false,
}: {
  locale?: Locale;
  completed: number;
  chapterDone?: boolean;
}) {
  const progress: ChapterProgress = { goals: GOALS, completed, total: GOALS.length };
  render(
    <LocaleProvider locale={locale}>
      <ProgressRail progress={progress} quizCount={2} chapterDone={chapterDone} forward={FORWARD} />
    </LocaleProvider>,
  );
  return screen.getByTestId("progress-rail");
}

const states = (rail: HTMLElement) => within(rail).getAllByRole("listitem").map((li) => li.getAttribute("data-state"));

describe("ProgressRail", () => {
  it("only shows on wide screens", () => {
    const rail = renderRail({ completed: 1 });
    expect(rail).toHaveClass("hidden", "xl:block");
  });

  it.each([
    ["en", "Progress"],
    ["vi", "Tiến độ"],
  ] as const)("labels itself in %s", (locale, label) => {
    const rail = renderRail({ locale, completed: 1 });
    expect(within(rail).getByText(label)).toHaveClass("eyebrow");
    expect(rail).toHaveAccessibleName(label);
  });

  it("shows the current step count large in the display font", () => {
    const rail = renderRail({ completed: 1 });
    const count = within(rail).getByTestId("rail-count");
    expect(count).toHaveTextContent("2 / 3");
    expect(count).toHaveClass("font-display");
  });

  it("caps the count at the last step once play is done", () => {
    const rail = renderRail({ completed: 3 });
    expect(within(rail).getByTestId("rail-count")).toHaveTextContent("3 / 3");
  });

  it("lists every goal then the quiz, ticking done ones and marking the current one", () => {
    const rail = renderRail({ completed: 1 });
    const items = within(rail).getAllByRole("listitem");
    expect(items.map((li) => li.textContent?.replace(/[✓]/g, "").trim())).toEqual([...GOALS, "Answer 2 questions"]);
    expect(states(rail)).toEqual(["done", "current", "upcoming", "upcoming"]);
    expect(items[0]).toHaveTextContent("✓");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items.filter((li) => li.hasAttribute("aria-current"))).toHaveLength(1);
    expect(items[2]).not.toHaveTextContent("✓");
  });

  it("makes the quiz the current step once every goal is done", () => {
    const rail = renderRail({ completed: 3 });
    expect(states(rail)).toEqual(["done", "done", "done", "current"]);
    expect(within(rail).getAllByRole("listitem")[3]).toHaveAttribute("aria-current", "step");
  });

  it.each([
    ["vi", "Trả lời 2 câu hỏi"],
    ["en", "Answer 2 questions"],
  ] as const)("names the quiz step in %s", (locale, label) => {
    const rail = renderRail({ locale, completed: 0 });
    expect(within(rail).getAllByRole("listitem").at(-1)).toHaveTextContent(label);
  });

  it("hides the next-chapter link until the chapter is completed", () => {
    const rail = renderRail({ completed: 3 });
    expect(within(rail).queryByRole("link")).not.toBeInTheDocument();
  });

  it("ticks the quiz and offers the next chapter once the chapter is completed", () => {
    const rail = renderRail({ completed: 3, chapterDone: true });
    expect(states(rail)).toEqual(["done", "done", "done", "done"]);
    expect(within(rail).queryByRole("listitem", { current: "step" })).not.toBeInTheDocument();
    expect(within(rail).getByRole("link", { name: FORWARD.label })).toHaveAttribute("href", FORWARD.href);
  });
});
