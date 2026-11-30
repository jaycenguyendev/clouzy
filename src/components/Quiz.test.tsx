import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { QuizQuestion } from "@/content/types";
import { Quiz } from "./Quiz";

const both = (s: string) => ({ nontech: `${s}-n`, tech: `${s}-t` });

const questions: QuizQuestion[] = [1, 2].map((n) => ({
  id: `q${n}`,
  prompt: both(`prompt${n}`),
  options: [
    { id: "a", label: both(`right${n}`) },
    { id: "b", label: both(`bad${n}`) },
  ],
  correctId: "a",
  feedback: { correct: both(`ok${n}`), wrong: both(`no${n}`) },
}));

describe("Quiz", () => {
  it("wrong option shows feedback.wrong[lens] and allows retry", async () => {
    const user = userEvent.setup();
    const onAllCorrect = vi.fn();
    render(<Quiz questions={questions} lens="tech" onAllCorrect={onAllCorrect} />);
    await user.click(screen.getByRole("button", { name: "bad1-t" }));
    expect(screen.getByText("no1-t")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "right1-t" }));
    expect(screen.getByText("ok1-t")).toBeInTheDocument();
    expect(screen.queryByText("no1-t")).not.toBeInTheDocument();
    expect(onAllCorrect).not.toHaveBeenCalled();
  });

  it("answering all correctly calls onAllCorrect once", async () => {
    const user = userEvent.setup();
    const onAllCorrect = vi.fn();
    render(<Quiz questions={questions} lens="nontech" onAllCorrect={onAllCorrect} />);
    await user.click(screen.getByRole("button", { name: "right1-n" }));
    await user.click(screen.getByRole("button", { name: "right2-n" }));
    expect(onAllCorrect).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "right1-n" }));
    expect(onAllCorrect).toHaveBeenCalledTimes(1);
  });
});
