import { describe, expect, it } from "vitest";
import { bundles } from "@/content";
import { PLAYABLE_STEPS } from "@/lib/chapterProgress";
import { CHAPTER_SLUGS } from "@/lib/types";

const VIETNAMESE = /[ăâđêôơưĂÂĐÊÔƠƯàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/;
const LENSES = ["nontech", "tech"] as const;

describe("chapter goals", () => {
  it.each(["vi", "en"] as const)("every chapter names a goal for every playable step in %s", (locale) => {
    for (const slug of CHAPTER_SLUGS) {
      const chapter = bundles[locale][slug];
      for (const lens of LENSES) {
        const playable = Object.keys(chapter.steps[lens]).filter((k) => k !== "done");
        expect([...PLAYABLE_STEPS[slug]].sort(), `${slug} step order`).toEqual(playable.sort());
        const goals = chapter.goals[lens] as Record<string, string>;
        expect(Object.keys(goals).sort(), `${locale} ${slug} ${lens}`).toEqual(playable.sort());
        for (const step of playable) {
          const goal = goals[step];
          expect(goal.trim(), `${locale} ${slug} ${lens} ${step}`).not.toBe("");
          expect(goal.split(/\s+/).length, `${locale} ${slug} ${lens} ${step}: ${goal}`).toBeLessThanOrEqual(6);
        }
      }
    }
  });

  it("english goals have no Vietnamese", () => {
    for (const slug of CHAPTER_SLUGS) {
      for (const lens of LENSES) {
        for (const goal of Object.values(bundles.en[slug].goals[lens] as Record<string, string>)) {
          expect(goal, `${slug} ${lens}`).not.toMatch(VIETNAMESE);
          expect(goal, `${slug} ${lens}`).not.toMatch(/b[aá]nh\s?m[iì]/i);
        }
      }
    }
  });

  it("progress and lock copy fill in the numbers", () => {
    expect(bundles.vi.site.chapter.progress(2, 3)).toBe("Bước 2/3");
    expect(bundles.en.site.chapter.progress(2, 3)).toBe("Step 2 of 3");
    expect(bundles.vi.site.chapter.locked.title(3)).toBe("Giải thích + 3 câu hỏi nhanh");
    expect(bundles.en.site.chapter.locked.title(3)).toBe("Explanation + 3 quick questions");
    expect(bundles.vi.site.chapter.locked.body(4)).toBe("Làm xong các bước bên dưới để mở khoá.");
    expect(bundles.en.site.chapter.locked.body(4)).toBe("Finish the steps below to unlock it.");
  });

  it("names the progress rail in both locales", () => {
    expect(bundles.vi.site.chapter.progressTitle).toBe("Tiến độ");
    expect(bundles.en.site.chapter.progressTitle).toBe("Progress");
    expect(bundles.en.site.chapter.progressTitle).not.toMatch(VIETNAMESE);
  });
});
