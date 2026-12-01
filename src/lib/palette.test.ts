import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.resolve(__dirname, "../app/globals.css"), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  if (!match) throw new Error(`token --${name} not found as a 6-digit hex in globals.css`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("palette", () => {
  it("palette meets contrast", () => {
    const bg = token("bg");
    expect(bg.toLowerCase()).toBe("#120d09");
    expect(token("line")).toMatch(/^#/);
    expect(token("accent-2")).toMatch(/^#/);
    expect(contrast(token("text"), bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(token("muted"), bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token("glow"), bg)).toBeGreaterThanOrEqual(4.5);
  });
});
