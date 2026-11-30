import { describe, expect, it } from "vitest";
import type { ScalingStep } from "@/sim/scaling/layout";
import { scalingContent } from "./scaling";

const STEPS: ScalingStep[] = ["single", "placeLb", "addInstance", "autoscale", "done"];

describe("scaling content", () => {
  it("explanation has at most 3 paragraphs per lens", () => {
    for (const lens of ["nontech", "tech"] as const) {
      const paragraphs = scalingContent.explanation[lens];
      expect(paragraphs.length).toBeGreaterThan(0);
      expect(paragraphs.length).toBeLessThanOrEqual(3);
    }
  });

  it("every ScalingStep has copy in both lenses", () => {
    for (const lens of ["nontech", "tech"] as const) {
      for (const step of STEPS) {
        expect(scalingContent.steps[lens][step].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("tech explanation covers health checks and boot time", () => {
    const text = scalingContent.explanation.tech.join(" ");
    expect(text).toMatch(/health check/i);
    expect(text).toMatch(/phút/);
  });

  it("sources lists the three AWS doc URLs", () => {
    expect(scalingContent.sources).toEqual(
      expect.arrayContaining([
        "https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html",
        "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-default-instance-warmup.html",
        "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html",
      ]),
    );
  });

  it("quiz has two questions whose correct option exists", () => {
    expect(scalingContent.quiz).toHaveLength(2);
    for (const q of scalingContent.quiz) {
      expect(q.options.map((o) => o.id)).toContain(q.correctId);
    }
  });

  it("the correct option is not first in every question", () => {
    expect(scalingContent.quiz.some((q) => q.options[0].id !== q.correctId)).toBe(true);
  });

  it("tech explanation says Auto Scaling also works without a load balancer", () => {
    expect(scalingContent.explanation.tech.join(" ")).toMatch(/không cần load balancer/i);
  });

  it("autoscale step tells the learner to push traffic high", () => {
    for (const lens of ["nontech", "tech"] as const) {
      expect(scalingContent.steps[lens].autoscale).toMatch(/60/);
      expect(scalingContent.hints[lens].autoscale!.trim().length).toBeGreaterThan(0);
    }
  });
});
