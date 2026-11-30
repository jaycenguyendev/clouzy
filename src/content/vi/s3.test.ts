import { describe, expect, it } from "vitest";
import type { S3Step } from "@/content/types";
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

describe("s3 content", () => {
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
    const keys = s3Content.ui.files.map((f) => f.key);
    expect(keys).toEqual(["anh/banh-mi.jpg", "video/quang-cao.mp4", "menu.pdf", "anh/banh-mi.jpg"]);
    expect(new Set(s3Content.ui.files.map((f) => f.id)).size).toBe(4);
    for (const lens of LENSES) {
      for (const f of s3Content.ui.files) {
        expect(s3Content.ui.fileName[lens][f.id]?.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("tech copy says objects are private by default", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/private/);
    expect(text).toMatch(/mặc định/);
    expect(s3Content.ui.privateNote.tech).toMatch(/private/);
    expect(s3Content.ui.privateNote.tech).toMatch(/quyền/);
    expect(text).not.toMatch(/public (theo )?mặc định|công khai (theo )?mặc định|ai cũng (mở|xem|tải) được/i);
  });

  it("tech copy states key, flat names, overwrite and durability", () => {
    const text = allCopy("tech");
    expect(text).toMatch(/bucket/);
    expect(text).toMatch(/object/);
    expect(text).toMatch(/key/);
    expect(text).toMatch(/99\.999999999%/);
    expect(text).toMatch(/versioning/i);
    expect(text).toMatch(/folder/);
  });

  it("never says unlimited without a qualifier", () => {
    for (const lens of LENSES) {
      const text = allCopy(lens);
      for (const m of text.matchAll(/không giới hạn|unlimited/gi)) {
        const before = text.slice(Math.max(0, m.index! - 12), m.index!);
        expect(before).toMatch(/gần như|thực tế/);
      }
    }
    expect(allCopy("tech")).toMatch(/gần như không giới hạn|thực tế không giới hạn/);
  });

  it("tech overwrite badge does not claim a kept older version", () => {
    expect(s3Content.ui.overwritten.tech(2)).toMatch(/ghi đè/);
    expect(s3Content.ui.overwritten.tech(2)).not.toMatch(/\bv2\b|version 2|phiên bản 2/i);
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
    expect(s3Content.ui.pickFileFirst.nontech).toMatch(/chọn[^.]*kho/i);
    expect(s3Content.ui.pickFileFirst.tech).toMatch(/chọn[^.]*bucket/i);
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
});
