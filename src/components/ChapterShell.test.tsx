import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Locale } from "@/lib/locale";
import { LocaleProvider } from "@/lib/LocaleProvider";
import { ProgressProvider } from "@/lib/ProgressProvider";
import { ChapterShell } from "./ChapterShell";

const GOALS = ["Drag the crowd down", "Add a kitchen", "Turn on auto-add"];

function shell(locale: Locale, completed: number, showAfterPlay: boolean) {
  return (
    <LocaleProvider locale={locale}>
      <ProgressProvider storage={null}>
        <ChapterShell
          slug="scaling"
          lens="nontech"
          play={<div>play</div>}
          explanation={["Why it works."]}
          quiz={<div>quiz body</div>}
          quizCount={2}
          progress={{ goals: GOALS, completed, total: GOALS.length }}
          showAfterPlay={showAfterPlay}
        />
      </ProgressProvider>
    </LocaleProvider>
  );
}

function renderShell(locale: Locale, completed: number, showAfterPlay = false) {
  return render(shell(locale, completed, showAfterPlay));
}

describe("ChapterShell locked teaser", () => {
  it.each([
    ["vi", "Giải thích + 2 câu hỏi nhanh", "Làm xong các bước bên dưới để mở khoá."],
    ["en", "Explanation + 2 quick questions", "Finish the steps below to unlock it."],
  ] as const)("says what unlocks and when in %s", (locale, title, body) => {
    renderShell(locale, 0);
    const teaser = screen.getByTestId("locked-teaser");
    expect(within(teaser).getByText(title)).toBeInTheDocument();
    expect(within(teaser).getByText(body)).toBeInTheDocument();
    expect(screen.queryByText("Why it works.")).not.toBeInTheDocument();
    expect(screen.queryByText("quiz body")).not.toBeInTheDocument();
  });

  it("lists one goal per step, ticks finished ones and marks the current one", () => {
    renderShell("en", 1);
    const items = within(screen.getByTestId("locked-teaser")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent?.replace(/[✓○●]/g, "").trim())).toEqual([...GOALS, "Answer 2 questions"]);
    expect(items[0]).toHaveTextContent("✓");
    expect(items[0]).toHaveAttribute("data-state", "done");
    expect(items[1]).not.toHaveTextContent("✓");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(items[2]).toHaveAttribute("data-state", "upcoming");
    expect(items[2]).not.toHaveAttribute("aria-current");
    expect(items[3]).toHaveAttribute("data-state", "upcoming");
    expect(items[3]).not.toHaveTextContent("✓");
  });

  it.each([
    ["vi", "Trả lời 2 câu hỏi"],
    ["en", "Answer 2 questions"],
  ] as const)("ends the checklist with the quiz in %s", (locale, label) => {
    renderShell(locale, 3);
    const items = within(screen.getByTestId("locked-teaser")).getAllByRole("listitem");
    expect(items.at(-1)).toHaveTextContent(label);
  });

  it("scrolls the unlocked explanation into view when the simulation completes", () => {
    const scroll = vi.fn();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scroll;
    try {
      const { rerender } = renderShell("en", 2);
      expect(scroll).not.toHaveBeenCalled();
      rerender(shell("en", 3, true));
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll.mock.contexts[0]).toContainElement(screen.getByText("Why it works."));
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it("swaps the teaser for the explanation and quiz once the chapter is done", () => {
    renderShell("en", 3, true);
    expect(screen.queryByTestId("locked-teaser")).not.toBeInTheDocument();
    expect(screen.getByText("Why it works.")).toBeInTheDocument();
    expect(screen.getByText("quiz body")).toBeInTheDocument();
  });

  it("puts the chapter's progress rail beside the content", () => {
    renderShell("en", 1);
    const rail = screen.getByTestId("progress-rail");
    expect(within(rail).getByTestId("rail-count")).toHaveTextContent("2 / 3");
    expect(within(rail).getAllByRole("listitem")).toHaveLength(GOALS.length + 1);
    expect(within(rail).queryByRole("link")).not.toBeInTheDocument();
  });
});
