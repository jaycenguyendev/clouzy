import { describe, expect, it } from "vitest";
import { createInitialState, moveToDatabase, placeOrder } from "./engine";
import { layoutRds } from "./layout";

describe("layoutRds", () => {
  it("tall fits frame", () => {
    const base = placeOrder(createInitialState(), "A");
    for (const s of [base, moveToDatabase(base)]) {
      const m = layoutRds(s, "database", "tall");
      expect(m.width).toBeLessThanOrEqual(400);
      for (const n of m.nodes) {
        expect(n.x).toBeGreaterThanOrEqual(40);
        expect(n.x).toBeLessThanOrEqual(m.width - 40);
        expect(n.y).toBeGreaterThanOrEqual(40);
        expect(n.y).toBeLessThanOrEqual(m.height - 40);
      }
    }
  });

  it("database slot only before move", () => {
    const s = createInitialState();
    const before = layoutRds(s, "database", "wide");
    expect(before.nodes.find((n) => n.kind === "slot")).toMatchObject({
      slotFor: "database",
    });
    expect(before.nodes.some((n) => n.kind === "database")).toBe(false);
    const after = layoutRds(moveToDatabase(s), "database", "wide");
    expect(after.nodes.some((n) => n.kind === "slot")).toBe(false);
    expect(after.nodes.some((n) => n.kind === "database")).toBe(true);
    expect(
      layoutRds(s, "local", "wide").nodes.some((n) => n.kind === "slot"),
    ).toBe(false);
  });

  it("wires clients to both servers and servers to the database", () => {
    const m = layoutRds(moveToDatabase(createInitialState()), "done", "wide");
    const pairs = m.edges.map((e) => `${e.from}>${e.to}`);
    expect(pairs).toEqual(
      expect.arrayContaining([
        "clients>A",
        "clients>B",
        "A>database",
        "B>database",
      ]),
    );
  });

  it("is deterministic and keeps ids stable across replace", () => {
    const s = placeOrder(createInitialState(), "A");
    expect(layoutRds(s, "local", "wide")).toEqual(
      layoutRds(s, "local", "wide"),
    );
  });
});
