import { describe, expect, it } from "vitest";
import { siteContent } from "./site";

const VIETNAMESE = /[àáãèéìíòóõùúýăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

describe("site content (en)", () => {
  it("landing title reads 'Cloud, as easy as making bánh mì'", () => {
    expect(siteContent.landing.titleLead).toBe("Cloud,");
    expect(siteContent.landing.titleHighlight).toBe("as easy as making bánh\u00a0mì");
  });

  it("lens switch has the fixed screen-reader label", () => {
    expect(siteContent.chapter.lensSwitch).toBe("Technical view");
  });

  it("viBanner holds English placeholders, never Vietnamese", () => {
    expect(siteContent.viBanner).toEqual({ text: "View in Vietnamese →", dismiss: "Close" });
  });

  it("404 page is English and links to the Vietnamese version", () => {
    expect(siteContent.notFound.title).toMatch(/not found/i);
    expect(siteContent.notFound.home).toMatch(/home/i);
    expect(siteContent.notFound.vietnamese).toBe("Vietnamese version");
  });

  it("nontech door introduces the Vietnamese bánh mì shop", () => {
    expect(siteContent.landing.doors.nontech.description).toMatch(/Vietnamese bánh mì shop/);
  });

  it("keeps the brand name", () => {
    expect(siteContent.siteName).toBe("Clouzy");
  });

  it("has no Vietnamese text besides bánh mì", () => {
    const text = JSON.stringify(siteContent).replace(/[Bb]ánh\smì/g, "");
    expect(text).not.toMatch(VIETNAMESE);
  });
});
