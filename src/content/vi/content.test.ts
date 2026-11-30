import { describe, expect, it } from "vitest";
import { CHAPTER_SLUGS } from "@/lib/types";
import type { ScalingStep } from "@/sim/scaling/layout";
import { chapters } from "./chapters";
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
});

describe("chapters", () => {
  it("lists 6 slugs in spec order and only scaling is available", () => {
    expect(chapters.map((c) => c.slug)).toEqual([...CHAPTER_SLUGS]);
    expect(chapters.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(chapters.filter((c) => c.available).map((c) => c.slug)).toEqual(["scaling"]);
  });

  it("tech explanation says Auto Scaling also works without a load balancer", () => {
    expect(scalingContent.explanation.tech.join(" ")).toMatch(/không cần load balancer/i);
  });

  it("autoscale step tells the learner to push traffic high", () => {
    for (const lens of ["nontech", "tech"] as const) {
      expect(scalingContent.steps[lens].autoscale).toMatch(/60/);
      expect(scalingContent.ui.lowTrafficHint[lens].trim().length).toBeGreaterThan(0);
    }
  });
});
