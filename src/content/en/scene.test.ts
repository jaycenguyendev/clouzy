import { describe, expect, it } from "vitest";
import { nodeLabels } from "./scene";

const VIETNAMESE = /[àáãèéìíòóõùúýăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

describe("scene labels (en)", () => {
  it("nontech labels use the shop metaphor", () => {
    expect(nodeLabels.nontech.clients).toBe("Customers");
    expect(nodeLabels.nontech.loadBalancer).toBe("Doorman");
    expect(nodeLabels.nontech.instance("i-3")).toBe("Kitchen 3");
    expect(nodeLabels.nontech.load(80)).toMatch(/80%/);
  });

  it("tech labels keep AWS terms", () => {
    expect(nodeLabels.tech.clients).toBe("Users");
    expect(nodeLabels.tech.loadBalancer).toBe("ALB");
    expect(nodeLabels.tech.instance("i-3")).toBe("EC2 i-3");
    expect(nodeLabels.tech.load(80)).toBe("80% CPU");
  });

  it("has no Vietnamese text in either lens", () => {
    for (const lens of ["nontech", "tech"] as const) {
      const l = nodeLabels[lens];
      const text = [l.clients, l.loadBalancer, l.instance("i-1"), l.pending, l.overloaded, l.draining, l.load(50)].join(" ");
      expect(text).not.toMatch(VIETNAMESE);
    }
  });
});
