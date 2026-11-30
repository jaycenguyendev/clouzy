import { describe, expect, it } from "vitest";
import { CHAPTER_SLUGS } from "@/lib/types";
import { chapters } from "./chapters";

describe("chapters", () => {
  it("lists 6 slugs in spec order and only cloud, ec2, s3, rds and scaling are available", () => {
    expect(chapters.map((c) => c.slug)).toEqual([...CHAPTER_SLUGS]);
    expect(chapters.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(chapters.filter((c) => c.available).map((c) => c.slug)).toEqual(["cloud", "ec2", "s3", "rds", "scaling"]);
  });
});
