import { describe, expect, it } from "vitest";
import { summaryContent } from "./summary";

const VIETNAMESE = /[àáãèéìíòóõùúýăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

describe("summary content (en)", () => {
  it("hosting line says this is a static site on Vercel", () => {
    expect(summaryContent.hostingLine).toBe("This is a static site, running on Vercel.");
  });

  it("tech parts keep the AWS names", () => {
    const p = summaryContent.parts;
    expect(p.region.tech).toBe("Region ap-southeast-1");
    expect(p.zone.tech).toEqual({ a: "AZ-a", b: "AZ-b" });
    expect(p.loadBalancer.tech).toBe("ALB");
    expect(p.autoScaling.tech).toBe("Auto Scaling group");
    expect(p.instance.tech).toBe("EC2");
    expect(p.dbPrimary.tech).toBe("RDS primary");
    expect(p.dbStandby.tech).toBe("RDS standby");
    expect(p.storage.tech).toBe("S3 bucket");
  });

  it("nontech heading names the bánh mì shop", () => {
    expect(summaryContent.heading.nontech).toMatch(/bánh mì/);
  });

  it("has no Vietnamese text besides bánh mì", () => {
    const text = JSON.stringify(summaryContent).replace(/[Bb]ánh mì/g, "");
    expect(text).not.toMatch(VIETNAMESE);
  });
});
