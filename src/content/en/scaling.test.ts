import { describe, expect, it } from "vitest";
import type { ScalingStep } from "@/sim/scaling/layout";
import { scalingContent } from "./scaling";

const STEPS: ScalingStep[] = ["single", "placeLb", "addInstance", "autoscale", "done"];
const VIETNAMESE = /[àáãèéìíòóõùúýăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

describe("scaling content (en)", () => {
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
    expect(text).toMatch(/a few minutes/i);
  });

  it("tech explanation keeps the metric intervals and the scale-in hedge", () => {
    const text = scalingContent.explanation.tech.join(" ");
    expect(text).toMatch(/by default/i);
    expect(text).toMatch(/5 minutes/);
    expect(text).toMatch(/detailed monitoring/i);
    expect(text).toMatch(/1 minute/);
    expect(text).toMatch(/CloudWatch alarm/);
    expect(text).toMatch(/availability/i);
    expect(text).toMatch(/warmup/i);
  });

  it("tech copy never claims scaling is instant", () => {
    const text = [
      ...scalingContent.explanation.tech,
      ...Object.values(scalingContent.steps.tech),
    ].join(" ");
    expect(text).not.toMatch(/scales? instantly|immediately (gets|receives)/i);
    expect(text).toMatch(/not instant/i);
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

  it("keeps the VI quiz ids and correct-option positions", () => {
    expect(scalingContent.quiz.map((q) => q.id)).toEqual(["why-drop", "what-lb-does"]);
    expect(scalingContent.quiz.map((q) => q.options.map((o) => o.id))).toEqual([
      ["instant", "takes-time", "doorman-builds"],
      ["create", "distribute"],
    ]);
    expect(scalingContent.quiz.map((q) => q.correctId)).toEqual(["takes-time", "distribute"]);
  });

  it("tech explanation says Auto Scaling also works without a load balancer", () => {
    expect(scalingContent.explanation.tech.join(" ")).toMatch(/without a load balancer/i);
  });

  it("autoscale step tells the learner to push traffic high", () => {
    for (const lens of ["nontech", "tech"] as const) {
      expect(scalingContent.steps[lens].autoscale).toMatch(/60/);
      expect(scalingContent.hints[lens].autoscale!.trim().length).toBeGreaterThan(0);
    }
  });

  it("introduces the bánh mì shop in the nontech hook", () => {
    expect(scalingContent.hook.nontech).toMatch(/bánh mì/);
  });

  it("has no Vietnamese text besides bánh mì", () => {
    const text = JSON.stringify(scalingContent).replace(/[Bb]ánh mì/g, "");
    expect(text).not.toMatch(VIETNAMESE);
  });
});
