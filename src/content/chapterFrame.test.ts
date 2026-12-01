import { describe, expect, it } from "vitest";
import { bundles } from "@/content";

describe("chapter frame content", () => {
  it("has the chapter eyebrow word in both locales", () => {
    expect(bundles.vi.site.chapter.eyebrow).toBe("Chương");
    expect(bundles.en.site.chapter.eyebrow).toBe("Chapter");
  });

  it.each(["vi", "en"] as const)("names both lenses for the pill switch in %s", (locale) => {
    const { lensNames } = bundles[locale].site.chapter;
    expect(lensNames.nontech.trim()).not.toBe("");
    expect(lensNames.tech.trim()).not.toBe("");
    expect(lensNames.nontech).not.toBe(lensNames.tech);
  });

  it.each(["vi", "en"] as const)("every title accent is a phrase of its title in %s", (locale) => {
    for (const c of bundles[locale].chapters) {
      for (const lens of ["nontech", "tech"] as const) {
        const accent = c.titleAccent?.[lens];
        expect(accent, `${c.slug} ${lens}`).toBeTruthy();
        expect(c.title[lens]).toContain(accent);
      }
    }
  });
});
