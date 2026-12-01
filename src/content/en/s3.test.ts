import { describe, expect, it } from "vitest";
import type { S3Step } from "@/content/types";
import { s3Content as vi } from "../vi/s3";
import { s3Content } from "./s3";

const STEPS: S3Step[] = ["upload", "retrieve", "done"];
const LENSES = ["nontech", "tech"] as const;

function uiText(lens: "nontech" | "tech"): string[] {
  const ui = s3Content.ui;
  return [
    ...Object.values(ui.fileName[lens]),
    ui.trayLabel[lens],
    ui.bucketName[lens],
    ui.bucketTarget[lens],
    ui.ticketsLabel[lens],
    ui.noTickets[lens],
    ui.keyLabel[lens],
    ui.urlLabel[lens],
    ui.privateNote[lens],
    ui.overwritten[lens](2),
    ui.retrieve[lens]("menu.pdf"),
    ui.retrieved[lens]("menu.pdf"),
    ui.lockedTickets[lens],
    ui.retrieveButton[lens],
    ui.pickFileFirst[lens],
  ];
}

function allCopy(lens: "nontech" | "tech"): string {
  const c = s3Content;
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

describe("s3 content (en)", () => {
  it("explanation has at most 3 paragraphs per lens", () => {
    for (const lens of LENSES) {
      expect(s3Content.explanation[lens].length).toBeGreaterThan(0);
      expect(s3Content.explanation[lens].length).toBeLessThanOrEqual(3);
    }
  });

  it("every S3Step has copy in both lenses", () => {
    for (const lens of LENSES) {
      for (const step of STEPS) {
        expect(s3Content.steps[lens][step].trim().length).toBeGreaterThan(0);
      }
      expect(s3Content.hints[lens].upload!.trim().length).toBeGreaterThan(0);
    }
  });

  it("file catalog has a newer version of the photo under the same key", () => {
    const files = s3Content.ui.files;
    const keys = files.map((f) => f.key);
    expect(keys).toEqual(["photos/banh-mi.jpg", "videos/promo.mp4", "menu.pdf", "photos/banh-mi.jpg"]);
    expect(new Set(files.map((f) => f.id)).size).toBe(4);
    for (const lens of LENSES) {
      for (const f of files) {
        expect(s3Content.ui.fileName[lens][f.id]?.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("file keys quoted in the tech copy exist in the catalog", () => {
    const keys = new Set(s3Content.ui.files.map((f) => f.key));
    const text = allCopy("tech");
    for (const m of text.matchAll(/\b[a-z]+\/[a-z-]+\.(?:jpg|mp4|pdf)\b/g)) {
      expect(keys).toContain(m[0]);
    }
    expect(text).toMatch(/photos\/banh-mi\.jpg/);
  });

  it("tech copy says objects are private by default", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/private/);
    expect(text).toMatch(/by default/i);
    expect(s3Content.ui.privateNote.tech).toMatch(/private/);
    expect(s3Content.ui.privateNote.tech).toMatch(/permission/i);
    expect(text).not.toMatch(/public by default|publicly (readable|accessible) by default|anyone can (open|see|view|download)/i);
  });

  it("tech copy states key, flat names, overwrite and durability", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/bucket/);
    expect(text).toMatch(/object/);
    expect(text).toMatch(/key/);
    expect(text).toMatch(/99\.999999999%/);
    expect(text).toMatch(/designed for/i);
    expect(text).toMatch(/versioning/i);
    expect(text).toMatch(/folder/);
    expect(text).toMatch(/flat/i);
    expect(text).toMatch(/overwrit/i);
  });

  it("never says unlimited without a qualifier", () => {
    for (const lens of LENSES) {
      const text = allCopy(lens);
      for (const m of text.matchAll(/unlimited|limitless|no limit/gi)) {
        const before = text.slice(Math.max(0, m.index! - 12), m.index!);
        expect(before).toMatch(/practically|virtually/i);
      }
    }
    expect(allCopy("tech")).toMatch(/practically unlimited/i);
  });

  it("tech overwrite badge does not claim a kept older version", () => {
    expect(s3Content.ui.overwritten.tech(2)).toMatch(/overwrit/i);
    expect(s3Content.ui.overwritten.tech(2)).not.toMatch(/\bv2\b|version 2|2nd version|second version/i);
  });

  it("sources list the AWS pages behind the tech copy", () => {
    for (const url of [
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-keys.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/DataDurability.html",
      "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html",
    ]) {
      expect(s3Content.sources).toContain(url);
    }
  });

  it("pick-file-first hint names the target in both lenses", () => {
    expect(s3Content.ui.pickFileFirst.nontech).toMatch(/(choose|pick|select)[^.]*storage room/i);
    expect(s3Content.ui.pickFileFirst.tech).toMatch(/(choose|pick|select)[^.]*bucket/i);
  });

  it("buttons quoted in the instructions match the real button label", () => {
    for (const lens of LENSES) {
      const instructions = [...Object.values(s3Content.steps[lens]), ...Object.values(s3Content.hints[lens])].join(" ");
      for (const m of instructions.matchAll(/“([^”]+)”/g)) {
        expect(m[1]).toBe(s3Content.ui.retrieveButton[lens]);
      }
    }
    expect(s3Content.steps.nontech.retrieve).toContain(`“${s3Content.ui.retrieveButton.nontech}”`);
    expect(s3Content.steps.tech.retrieve).toContain(s3Content.ui.retrieveButton.tech);
  });

  it("sources include the AWS page on uploading to an existing key", () => {
    expect(s3Content.sources).toContain("https://docs.aws.amazon.com/AmazonS3/latest/userguide/upload-objects.html");
  });

  it("quiz correct options exist and are not always first", () => {
    expect(s3Content.quiz.length).toBeGreaterThan(0);
    for (const q of s3Content.quiz) {
      expect(q.options.map((o) => o.id)).toContain(q.correctId);
    }
    expect(s3Content.quiz.some((q) => q.options[0].id !== q.correctId)).toBe(true);
  });

  it("matches the Vietnamese structure: quiz ids, option order, answers, steps, files, sources", () => {
    const shape = (c: typeof vi) => ({
      quiz: c.quiz.map((q) => ({ id: q.id, options: q.options.map((o) => o.id), correctId: q.correctId })),
      steps: LENSES.map((l) => Object.keys(c.steps[l])),
      hints: LENSES.map((l) => Object.keys(c.hints[l])),
      files: c.ui.files.map((f) => ({ id: f.id, sizeKb: f.sizeKb })),
      bucket: c.ui.bucketName.tech,
      sources: c.sources,
    });
    expect(shape(s3Content)).toEqual(shape(vi));
  });

  it("is written in English", () => {
    for (const lens of LENSES) {
      expect(allCopy(lens).replace(/bánh mì/gi, "")).not.toMatch(/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i);
      expect(allCopy(lens)).not.toMatch(/\banh\/|quang-cao/);
    }
  });
});
