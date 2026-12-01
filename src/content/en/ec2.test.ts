import { describe, expect, it } from "vitest";
import type { Ec2Step } from "@/content/types";
import { GOAL_RPS, INSTANCE_SPECS } from "@/sim/ec2/constants";
import { ec2Content as vi } from "../vi/ec2";
import { ec2Content } from "./ec2";

const STEPS: Ec2Step[] = ["choose", "launch", "traffic", "resize", "done"];
const LENSES = ["nontech", "tech"] as const;

function allCopy(lens: "nontech" | "tech"): string {
  const c = ec2Content;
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

function uiText(lens: "nontech" | "tech"): string {
  const ui = ec2Content.ui;
  return [
    ui.sizePickerLabel[lens],
    ...Object.values(ui.sizeName[lens]),
    ui.vcpu[lens](2),
    ui.memory[lens](8),
    ui.relativePrice[lens](2),
    ...Object.values(ui.actions[lens]),
    ui.statusLabel[lens],
    ...Object.values(ui.status[lens]),
    ui.trafficLabel[lens],
    ui.costLabel[lens],
    ui.pricingLink[lens],
    ui.clients[lens],
    ui.emptySlot[lens],
    ui.served[lens](10),
    ui.dropped[lens](10),
    ui.remaining[lens](3),
    ui.needBigger[lens](40, 30),
    ui.needBigger[lens](20, 15),
    ui.pickBigger[lens],
    ui.resizeNeutral[lens],
    ui.tooMuchTraffic[lens](60),
    ui.oversized[lens],
  ].join(" ");
}

describe("ec2 content (en)", () => {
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
    const text = allCopy("tech");
    expect(ec2Content.hints.tech.resize!).toMatch(/stop/i);
    expect(text).toMatch(/EBS/);
    expect(text).toMatch(/(must|have to) stop/i);
  });

  it("tech copy states the lifecycle and billing rules", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/virtual server/i);
    expect(text).toMatch(/pending/);
    expect(text).toMatch(/running/);
    expect(text).toMatch(/double/i);
    expect(text).toMatch(/roughly double/i);
    expect(text).toMatch(/per second|by the second/i);
    expect(text).not.toMatch(/\$\s?\d|USD/);
  });

  it("no copy names a real price", () => {
    for (const lens of LENSES) {
      expect(`${allCopy(lens)} ${uiText(lens)}`).not.toMatch(/\$\s?\d|USD/);
    }
  });

  it("size cards show relative price from the specs", () => {
    for (const lens of LENSES) {
      for (const spec of Object.values(INSTANCE_SPECS)) {
        expect(ec2Content.ui.relativePrice[lens](spec.relativePrice)).toContain(`×${spec.relativePrice}`);
      }
    }
  });

  it("buttons quoted in the instructions match the real button labels", () => {
    for (const lens of LENSES) {
      const labels = Object.values(ec2Content.ui.actions[lens]);
      const instructions = [
        ...Object.values(ec2Content.steps[lens]),
        ...Object.values(ec2Content.hints[lens]),
        ec2Content.ui.resizeNeutral[lens],
        ec2Content.ui.pickBigger[lens],
        ec2Content.ui.needBigger[lens](40, 30),
      ].join(" ");
      const quoted = [...instructions.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
      for (const q of quoted) expect(labels).toContain(q);
    }
    for (const label of Object.values(ec2Content.ui.actions.nontech)) {
      expect(Object.values(ec2Content.steps.nontech).join(" ") + ec2Content.ui.resizeNeutral.nontech).toContain(`“${label}”`);
    }
  });

  it("introduces the shop without re-explaining it", () => {
    expect(ec2Content.hook.nontech).toMatch(/bánh mì shop/);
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

  it("matches the Vietnamese structure: quiz ids, option order, answers, steps, sources", () => {
    const shape = (c: typeof vi) => ({
      quiz: c.quiz.map((q) => ({ id: q.id, options: q.options.map((o) => o.id), correctId: q.correctId })),
      steps: LENSES.map((l) => Object.keys(c.steps[l])),
      hints: LENSES.map((l) => Object.keys(c.hints[l])),
      sources: c.sources,
      pricingUrl: c.ui.pricingUrl,
      sizes: LENSES.map((l) => Object.keys(c.ui.sizeName[l])),
      status: LENSES.map((l) => Object.keys(c.ui.status[l])),
    });
    expect(shape(ec2Content)).toEqual(shape(vi));
  });

  it("is written in English", () => {
    for (const lens of LENSES) {
      expect(`${allCopy(lens)} ${uiText(lens)}`.replace(/bánh mì/gi, "")).not.toMatch(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
    }
  });
});
