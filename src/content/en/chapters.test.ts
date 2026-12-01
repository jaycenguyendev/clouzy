import { describe, expect, it } from "vitest";
import { CHAPTER_SLUGS } from "@/lib/types";
import { chapters } from "./chapters";

const VIETNAMESE = /[àáãèéìíòóõùúýăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

describe("chapters (en)", () => {
  it("lists 6 slugs in spec order and all six are available", () => {
    expect(chapters.map((c) => c.slug)).toEqual([...CHAPTER_SLUGS]);
    expect(chapters.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(chapters.filter((c) => c.available).map((c) => c.slug)).toEqual(["cloud", "ec2", "s3", "rds", "scaling", "az"]);
  });

  it("every chapter has an English title in both lenses", () => {
    for (const c of chapters) {
      for (const lens of ["nontech", "tech"] as const) {
        expect(c.title[lens].trim().length).toBeGreaterThan(0);
        expect(c.title[lens]).not.toMatch(VIETNAMESE);
      }
    }
  });

  it("tech titles keep the AWS service names", () => {
    expect(chapters.map((c) => c.title.tech)).toEqual([
      expect.stringMatching(/cloud/i),
      expect.stringMatching(/^EC2/),
      expect.stringMatching(/^S3/),
      expect.stringMatching(/^RDS/),
      expect.stringMatching(/Load Balancer.*Auto Scaling/),
      expect.stringMatching(/Availability Zones?.*Regions?/),
    ]);
  });
});
