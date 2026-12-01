import { describe, expect, it } from "vitest";
import type { AzAction, AzStep } from "@/content/types";
import { azContent } from "./az";

const STEPS: AzStep[] = ["concentrated", "spread", "failAgain", "region", "done"];
const ACTIONS: AzAction[] = ["fail", "restore"];
const LENSES = ["nontech", "tech"] as const;
const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const ZONES = ["a", "b", "c"] as const;

function uiText(lens: "nontech" | "tech"): string[] {
  const ui = azContent.ui;
  return [
    ...Object.values(ui.actions[lens]),
    ui.acknowledge[lens],
    ui.trayLabel[lens],
    ...Object.values(ui.hints[lens]),
    ...ui.goals[lens],
    ...ZONES.flatMap((z) => [ui.slotLabel[lens][z], ui.zoneName[lens][z]]),
    ui.instanceName[lens]("i-1"),
    ui.zoneDown[lens],
    ui.regionName[lens],
    ui.lbName[lens],
    ui.flow[lens](20, 30),
    ui.event.failed[lens]("a", 0, 30),
    ui.event.failed[lens]("a", 20, 30),
    ui.event.restored[lens]("a"),
    ui.event.moved[lens]("i-2", "b"),
    ui.event.sameZone[lens]("i-2", "a"),
    ui.regionMap.title[lens],
    ui.regionMap.note[lens],
    ui.regionMap.here[lens],
    ...ui.regionMap.regions.map((r) => r.name[lens]),
  ];
}

function allCopy(lens: "nontech" | "tech"): string {
  const c = azContent;
  return [
    c.hook[lens],
    ...Object.values(c.steps[lens]),
    ...Object.values(c.hints[lens]),
    ...c.explanation[lens],
    c.success[lens],
    ...c.quiz.flatMap((q) => [q.prompt[lens], q.feedback.correct[lens], q.feedback.wrong[lens], ...q.options.map((o) => o.label[lens])]),
    ...uiText(lens),
  ].join(" ");
}

describe("az content", () => {
  it("explanation has at most 3 paragraphs per lens", () => {
    for (const lens of LENSES) {
      expect(azContent.explanation[lens].length).toBeGreaterThan(0);
      expect(azContent.explanation[lens].length).toBeLessThanOrEqual(3);
    }
  });

  it("every step has copy and step copy names the controls it asks for", () => {
    for (const lens of LENSES) {
      for (const step of STEPS) expect(azContent.steps[lens][step].trim().length).toBeGreaterThan(0);
      for (const a of ACTIONS) expect(azContent.ui.actions[lens][a].trim().length).toBeGreaterThan(0);
      const quote = (s: string) => `“${s}”`;
      expect(azContent.steps[lens].concentrated).toContain(quote(azContent.ui.actions[lens].fail));
      expect(azContent.steps[lens].concentrated).toContain(quote(azContent.ui.actions[lens].restore));
      expect(azContent.steps[lens].spread).toContain(quote(azContent.ui.instanceName[lens]("i-2")));
      expect(azContent.steps[lens].spread).toContain(azContent.ui.zoneName[lens].b);
      expect(azContent.steps[lens].failAgain).toContain(quote(azContent.ui.actions[lens].fail));
      expect(azContent.steps[lens].region).toContain(quote(azContent.ui.acknowledge[lens]));
      expect(azContent.ui.hints[lens].restore).toContain(quote(azContent.ui.actions[lens].restore));
      expect(azContent.ui.hints[lens].pickFirst).toContain(quote(azContent.ui.instanceName[lens]("i-2")));
      expect(azContent.ui.hints[lens].oneZone).toContain(azContent.ui.zoneName[lens].b);
    }
  });

  it("failAgain and region copy name the zone the learner spread into", () => {
    for (const lens of LENSES) {
      for (const step of ["failAgain", "region"] as const) {
        const copy = azContent.ui.zoneSteps[lens][step];
        expect(copy("c")).toContain(azContent.ui.zoneName[lens].c);
        expect(copy("c")).not.toContain(azContent.ui.zoneName[lens].b);
        expect(copy("b")).toBe(azContent.steps[lens][step]);
      }
    }
  });

  it("tech copy never calls an AZ a single data center", () => {
    const text = allCopy("tech");
    expect(text).not.toMatch(/(a single|one single|just one|only one) data center/i);
    expect(text).not.toMatch(/(AZ|Availability Zone)[^.]{0,40}\b(is|means) (a|one) (single )?data center/i);
    expect(text).toMatch(/one or more (discrete )?data centers/);
  });

  it("tech copy says cross-Region failover is not automatic", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/Region[^.]{0,80}not automatic/);
    expect(text).toMatch(/Route 53/);
    expect(text).not.toMatch(/Region[^.]{0,40}automatically (fails?|failing|switch|switches|shifts?|moves?|routes?|redirects?)/i);
  });

  it("tech copy covers regions, load balancer health routing and reduced capacity", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/geographic area/);
    expect(text).toMatch(/healthy/);
    expect(text).toMatch(/20 of 30/);
    expect(text).toMatch(/Auto Scaling[^.]{0,60}\bcan\b/);
    expect(text).not.toMatch(/Auto Scaling[^.]{0,40}(always|guarantees?|certainly|will definitely)/i);
  });

  it("nontech copy uses kitchens in different buildings of one city", () => {
    const text = allCopy("nontech");
    expect(text).toMatch(/building/);
    expect(text).toMatch(/city/);
    expect(text).not.toMatch(/\b(AZ|Region|ELB|ALB|EC2)\b/);
  });

  it("sources list the AWS pages behind the tech copy", () => {
    for (const url of [
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html",
      "https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/availability-zones.html",
      "https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-availability-zones.html",
      "https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions.html",
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-benefits.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-availability-zone-balanced.html",
      "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-configuring.html",
    ]) {
      expect(azContent.sources).toContain(url);
    }
  });

  it("region map lists a few real Regions with their codes", () => {
    const codes = azContent.ui.regionMap.regions.map((r) => r.code);
    expect(codes).toEqual(["ap-southeast-1", "ap-northeast-1", "eu-central-1", "us-east-1"]);
    expect(azContent.ui.regionMap.regions.map((r) => r.name.tech)).toEqual([
      "Asia Pacific (Singapore)",
      "Asia Pacific (Tokyo)",
      "Europe (Frankfurt)",
      "US East (N. Virginia)",
    ]);
  });

  it("has no Vietnamese text in either lens", () => {
    for (const lens of LENSES) {
      expect(allCopy(lens).replace(/bánh mì/gi, "")).not.toMatch(VIETNAMESE);
    }
  });

  it("quiz correct options exist and are not always first", () => {
    expect(azContent.quiz.length).toBeGreaterThan(0);
    for (const q of azContent.quiz) expect(q.options.map((o) => o.id)).toContain(q.correctId);
    expect(azContent.quiz.some((q) => q.options[0].id !== q.correctId)).toBe(true);
  });
});
