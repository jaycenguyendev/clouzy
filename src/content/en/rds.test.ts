import { describe, expect, it } from "vitest";
import type { RdsAction, RdsStep } from "@/content/types";
import { rdsContent } from "./rds";

const STEPS: RdsStep[] = ["local", "placeDb", "shared", "done"];
const ACTIONS: RdsAction[] = ["order", "lookup", "replace"];
const LENSES = ["nontech", "tech"] as const;
const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

function uiText(lens: "nontech" | "tech"): string[] {
  const ui = rdsContent.ui;
  return [
    ...Object.values(ui.actions[lens]),
    ...Object.values(ui.next[lens].local),
    ...Object.values(ui.next[lens].shared),
    ...ui.goals[lens].local,
    ...ui.goals[lens].shared,
    ui.trayLabel[lens],
    ui.paletteLabel[lens],
    ui.slotLabel[lens],
    ui.clients[lens],
    ui.serverName[lens]("A", 2),
    ui.localBook[lens](2),
    ui.stateless[lens],
    ui.databaseName[lens],
    ui.databaseBook[lens](2),
    ...ui.standby[lens],
    ui.orderName[lens]("ord-1"),
    ui.event.placed[lens]("A", "ord-1", false),
    ui.event.placed[lens]("A", "ord-1", true),
    ui.event.found[lens]("B", "ord-1"),
    ui.event.missing[lens]("B", "ord-1"),
    ui.event.replaced[lens]("A", "A2", 1),
    ui.event.replaced[lens]("A", "A2", 0),
    ui.event.moved[lens](2),
  ];
}

function allCopy(lens: "nontech" | "tech"): string {
  const c = rdsContent;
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
    ...uiText(lens),
  ].join(" ");
}

describe("rds content", () => {
  it("explanation has at most 3 paragraphs per lens", () => {
    for (const lens of LENSES) {
      expect(rdsContent.explanation[lens].length).toBeGreaterThan(0);
      expect(rdsContent.explanation[lens].length).toBeLessThanOrEqual(3);
    }
  });

  it("every step, action and next hint has copy in both lenses", () => {
    for (const lens of LENSES) {
      for (const step of STEPS) expect(rdsContent.steps[lens][step].trim().length).toBeGreaterThan(0);
      expect(rdsContent.hints[lens].placeDb!.trim().length).toBeGreaterThan(0);
      for (const a of ACTIONS) {
        expect(rdsContent.ui.actions[lens][a].trim().length).toBeGreaterThan(0);
        expect(rdsContent.ui.next[lens].local[a]).toContain(`“${rdsContent.ui.actions[lens][a]}”`);
        expect(rdsContent.ui.next[lens].shared[a]).toContain(`“${rdsContent.ui.actions[lens][a]}”`);
      }
    }
  });

  it("step copy names the buttons it asks for", () => {
    for (const lens of LENSES) {
      for (const step of ["local", "shared"] as const) {
        for (const a of ACTIONS) expect(rdsContent.steps[lens][step]).toContain(`“${rdsContent.ui.actions[lens][a]}”`);
      }
      expect(rdsContent.steps[lens].placeDb).toContain(`“${rdsContent.ui.paletteLabel[lens]}”`);
      expect(rdsContent.hints[lens].placeDb).toContain(`“${rdsContent.ui.paletteLabel[lens]}”`);
    }
  });

  it("tech copy does not say every stop loses data", () => {
    const text = allCopy("tech");
    expect(text).not.toMatch(/\b(every|each|any|whenever)\b[^.]{0,15}\bstop/i);
    expect(text).not.toMatch(/stop[^.]{0,40}(lose|lost|loses|delete|deleted|deletes|wipe|wiped|erase|erased)[^.]{0,20}(everything|all\b|every)/i);
    expect(text).not.toMatch(/stop[^.]{0,30}EBS[^.]{0,30}(lose|lost|delete|deleted|wipe|wiped|erase|erased|gone)/i);
    expect(text).toMatch(/root EBS volume/);
    expect(text).toMatch(/DeleteOnTermination/);
    expect(text).toMatch(/instance store/);
    expect(text).toMatch(/EBS[^.]{0,20}(persists|survives|is kept|stays)/);
  });

  it("tech copy covers stateless servers, a shared database and what RDS manages", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/stateless/);
    expect(text).toMatch(/Auto Scaling/);
    expect(text).toMatch(/Amazon RDS/);
    expect(text).toMatch(/backup/);
    expect(text).toMatch(/patching/);
    expect(text).toMatch(/Multi-AZ/);
    expect(text).toMatch(/standby/);
    expect(text).toMatch(/optional/i);
    expect(text).not.toMatch(/standby[^.]{0,30}(serves?|serving|handles?|handling|takes?|taking|accepts?|receives?) (reads?|read traffic|read requests)/i);
    expect(text).not.toMatch(/standby[^.]{0,30}\b(is|are) readable/i);
  });

  it("sources list the AWS pages behind the tech copy", () => {
    for (const url of [
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html",
      "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/terminating-instances.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/preserving-volumes-on-termination.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/Stop_Start.html",
      "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/how-ec2-instance-stop-start-works.html",
      "https://docs.aws.amazon.com/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html",
      "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_stateless.html",
    ]) {
      expect(rdsContent.sources).toContain(url);
    }
  });

  it("standby-not-readable claim is scoped to a Multi-AZ DB instance deployment", () => {
    const para = rdsContent.explanation.tech[2];
    expect(para).toMatch(/Multi-AZ DB instance[^.]*one standby[^.]*not used for reads/);
    expect(para).toMatch(/Multi-AZ DB cluster[^.]*can (also )?be read/);
    expect(rdsContent.sources).toContain("https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html");
  });

  it("Auto Scaling terminating instead of stopping is a default and is sourced", () => {
    expect(allCopy("tech")).toMatch(/(Auto Scaling[^.]{0,20}by default|by default[^.]{0,20}Auto Scaling)[^.]{0,40}terminat/);
    expect(rdsContent.sources).toContain("https://docs.aws.amazon.com/autoscaling/ec2/userguide/auto-scaling-benefits.html");
  });

  it("has no Vietnamese text in either lens", () => {
    for (const lens of LENSES) {
      expect(allCopy(lens).replace(/bánh mì/gi, "")).not.toMatch(VIETNAMESE);
    }
  });

  it("quiz correct options exist and are not always first", () => {
    expect(rdsContent.quiz.length).toBeGreaterThan(0);
    for (const q of rdsContent.quiz) expect(q.options.map((o) => o.id)).toContain(q.correctId);
    expect(rdsContent.quiz.some((q) => q.options[0].id !== q.correctId)).toBe(true);
  });
});
