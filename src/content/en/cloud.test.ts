import { describe, expect, it } from "vitest";
import type { CloudStep } from "@/content/types";
import { HIGH_DEMAND, LOW_DEMAND } from "@/sim/cloud/constants";
import { cloudContent as vi } from "../vi/cloud";
import { cloudContent } from "./cloud";

const STEPS: CloudStep[] = ["quiet", "busy", "done"];
const LENSES = ["nontech", "tech"] as const;

function allCopy(lens: "nontech" | "tech"): string {
  const c = cloudContent;
  return [
    c.hook[lens],
    ...Object.values(c.steps[lens]),
    ...Object.values(c.hints[lens]),
    ...c.explanation[lens],
    c.success[lens],
    ...c.quiz.flatMap((q) => [
      q.prompt[lens],
      q.feedback.correct[lens],
      q.feedback.wrong[lens],
      ...q.options.map((o) => o.label[lens]),
    ]),
  ].join(" ");
}

describe("cloud content (en)", () => {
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
    const text = allCopy("tech");
    expect(text).not.toMatch(/always cheaper/i);
    expect(text).not.toMatch(/instantly|immediately/i);
    expect(text).toMatch(/a few minutes/i);
    expect(text).toMatch(/pay-as-you-go/i);
  });

  it("everyday copy does not call renting always cheaper or instant either", () => {
    const text = allCopy("nontech");
    expect(text).not.toMatch(/always cheaper/i);
    expect(text).not.toMatch(/instantly|immediately/i);
  });

  it("introduces the shop as a plain sandwich shop", () => {
    expect(cloudContent.hook.nontech).toMatch(/a sandwich shop/);
    expect(cloudContent.hook.nontech).not.toMatch(/Vietnamese/);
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

  it("matches the Vietnamese structure: quiz ids, option order, answers, steps, sources", () => {
    const shape = (c: typeof vi) => ({
      quiz: c.quiz.map((q) => ({ id: q.id, options: q.options.map((o) => o.id), correctId: q.correctId })),
      steps: LENSES.map((l) => Object.keys(c.steps[l])),
      hints: LENSES.map((l) => Object.keys(c.hints[l])),
      sources: c.sources,
    });
    expect(shape(cloudContent)).toEqual(shape(vi));
  });

  it("is written in English", () => {
    for (const lens of LENSES) {
      const ui = cloudContent.ui;
      const uiText = [
        ui.demandLabel[lens],
        ui.costLabel[lens],
        ...Object.values(ui.sideTitle[lens]),
        ui.clients[lens],
        ui.capacity[lens](5),
        ui.idle[lens](5),
        ui.dropped[lens](5),
        ui.adjusting[lens],
        ui.meter[lens],
      ].join(" ");
      expect(`${allCopy(lens)} ${uiText}`).not.toMatch(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
    }
  });
});
