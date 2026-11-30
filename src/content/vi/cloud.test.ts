import { describe, expect, it } from "vitest";
import type { CloudStep } from "@/content/types";
import { HIGH_DEMAND, LOW_DEMAND } from "@/sim/cloud/constants";
import { cloudContent } from "./cloud";

const STEPS: CloudStep[] = ["quiet", "busy", "done"];
const LENSES = ["nontech", "tech"] as const;

function allTechCopy(): string {
  const c = cloudContent;
  return [
    c.hook.tech,
    ...Object.values(c.steps.tech),
    ...Object.values(c.hints.tech),
    ...c.explanation.tech,
    c.success.tech,
    ...c.quiz.flatMap((q) => [
      q.prompt.tech,
      q.feedback.correct.tech,
      q.feedback.wrong.tech,
      ...q.options.map((o) => o.label.tech),
    ]),
  ].join(" ");
}

describe("cloud content", () => {
  it("explanation has at most 3 paragraphs per lens", () => {
    for (const lens of LENSES) {
      expect(cloudContent.explanation[lens].length).toBeGreaterThan(0);
      expect(cloudContent.explanation[lens].length).toBeLessThanOrEqual(3);
    }
  });

  it("every CloudStep has copy in both lenses", () => {
    for (const lens of LENSES) {
      for (const step of STEPS) {
        expect(cloudContent.steps[lens][step].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("step copy names the same thresholds the sim uses", () => {
    for (const lens of LENSES) {
      expect(cloudContent.steps[lens].quiet).toContain(String(LOW_DEMAND));
      expect(cloudContent.steps[lens].busy).toContain(String(HIGH_DEMAND));
      expect(cloudContent.hints[lens].busy!).toContain(String(HIGH_DEMAND));
      expect(cloudContent.hints[lens].quiet!).toContain(String(LOW_DEMAND));
    }
  });

  it("tech copy does not call cloud always cheaper or instant", () => {
    const text = allTechCopy();
    expect(text).not.toMatch(/luôn rẻ hơn/i);
    expect(text).not.toMatch(/ngay lập tức/i);
    expect(text).toMatch(/vài phút/);
    expect(text).toMatch(/pay-as-you-go/i);
  });

  it("sources lists the AWS six advantages page", () => {
    expect(cloudContent.sources).toContain(
      "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html",
    );
  });

  it("quiz correct options exist and are not always first", () => {
    expect(cloudContent.quiz.length).toBeGreaterThan(0);
    for (const q of cloudContent.quiz) {
      expect(q.options.map((o) => o.id)).toContain(q.correctId);
    }
    expect(cloudContent.quiz.some((q) => q.options[0].id !== q.correctId)).toBe(true);
  });
});
