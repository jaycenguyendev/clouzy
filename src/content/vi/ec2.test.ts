import { describe, expect, it } from "vitest";
import type { Ec2Step } from "@/content/types";
import { GOAL_RPS, INSTANCE_SPECS } from "@/sim/ec2/constants";
import { ec2Content } from "./ec2";

const STEPS: Ec2Step[] = ["choose", "launch", "traffic", "resize", "done"];
const LENSES = ["nontech", "tech"] as const;

function allTechCopy(): string {
  const c = ec2Content;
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

describe("ec2 content", () => {
  it("explanation has at most 3 paragraphs per lens", () => {
    for (const lens of LENSES) {
      expect(ec2Content.explanation[lens].length).toBeGreaterThan(0);
      expect(ec2Content.explanation[lens].length).toBeLessThanOrEqual(3);
    }
  });

  it("every Ec2Step has copy in both lenses", () => {
    for (const lens of LENSES) {
      for (const step of STEPS) {
        expect(ec2Content.steps[lens][step].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("step copy and hints name the numbers the sim uses", () => {
    const max = INSTANCE_SPECS["m5.2xlarge"].capacityRps;
    for (const lens of LENSES) {
      expect(ec2Content.steps[lens].traffic).toContain(String(GOAL_RPS));
      expect(ec2Content.hints[lens].traffic!).toContain(String(GOAL_RPS));
      expect(ec2Content.ui.tooMuchTraffic[lens](max)).toContain(String(max));
      expect(ec2Content.ui.needBigger[lens](40, 30)).toContain("40");
      expect(ec2Content.ui.needBigger[lens](40, 30)).toContain("30");
    }
  });

  it("tech copy says resizing needs a stop", () => {
    const text = allTechCopy();
    expect(ec2Content.hints.tech.resize!).toMatch(/dừng|stop/i);
    expect(text).toMatch(/EBS/);
    expect(text).toMatch(/phải (dừng|stop)/i);
  });

  it("tech copy states the lifecycle and billing rules", () => {
    const text = allTechCopy();
    expect(text).toMatch(/virtual server/i);
    expect(text).toMatch(/pending/);
    expect(text).toMatch(/running/);
    expect(text).toMatch(/gấp đôi/);
    expect(text).not.toMatch(/\$\s?\d|USD/);
  });

  it("size cards show relative price from the specs", () => {
    for (const lens of LENSES) {
      for (const spec of Object.values(INSTANCE_SPECS)) {
        expect(ec2Content.ui.relativePrice[lens](spec.relativePrice)).toContain(`×${spec.relativePrice}`);
      }
    }
  });

  it("sources list the AWS pages behind the tech copy", () => {
    for (const url of [
      "https://docs.aws.amazon.com/ec2/latest/instancetypes/instance-type-names.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-resize.html",
      "https://aws.amazon.com/ec2/pricing/on-demand/",
    ]) {
      expect(ec2Content.sources).toContain(url);
    }
    expect(ec2Content.ui.pricingUrl).toBe("https://aws.amazon.com/ec2/pricing/on-demand/");
  });

  it("quiz correct options exist and are not always first", () => {
    expect(ec2Content.quiz.length).toBeGreaterThan(0);
    for (const q of ec2Content.quiz) {
      expect(q.options.map((o) => o.id)).toContain(q.correctId);
    }
    expect(ec2Content.quiz.some((q) => q.options[0].id !== q.correctId)).toBe(true);
  });
});
