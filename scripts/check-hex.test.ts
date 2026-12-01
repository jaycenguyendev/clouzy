import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("check:hex", () => {
  it("finds no hard-coded hex colours in skins, scene and components", () => {
    const result = spawnSync(process.execPath, [path.resolve(__dirname, "check-hex.mjs")], { encoding: "utf8" });
    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });
});
