import { describe, expect, it } from "vitest";
import {
  createInitialState,
  lookupLatest,
  moveToDatabase,
  placeOrder,
  replaceServer,
} from "./engine";

describe("rds engine", () => {
  it("starts with two empty servers in local mode", () => {
    const s = createInitialState();
    expect(s.servers.map((x) => x.id)).toEqual(["A", "B"]);
    expect(s.mode).toBe("local");
    expect(s.database).toEqual([]);
  });

  it("local orders are invisible to the other server", () => {
    const placed = placeOrder(createInitialState(), "A");
    expect(placed.servers[0].localOrders).toEqual(["don-1"]);
    const onA = lookupLatest(placed, "A");
    expect(onA.lastLookup).toEqual({
      serverId: "A",
      orderId: "don-1",
      found: true,
    });
    const onB = lookupLatest(placed, "B");
    expect(onB.lastLookup).toEqual({
      serverId: "B",
      orderId: "don-1",
      found: false,
    });
    expect(onB.seen.missOnOtherServer).toBe(true);
    expect(onA.seen.missOnOtherServer).toBe(false);
  });

  it("latest order is global across servers", () => {
    let s = placeOrder(createInitialState(), "A");
    s = placeOrder(s, "B");
    expect(lookupLatest(s, "A").lastLookup).toMatchObject({
      orderId: "don-2",
      found: false,
    });
    expect(lookupLatest(s, "B").lastLookup).toMatchObject({
      orderId: "don-2",
      found: true,
    });
  });

  it("replacing a server loses its local orders", () => {
    const s = replaceServer(placeOrder(createInitialState(), "A"), "A");
    expect(s.servers[0]).toEqual({ id: "A2", localOrders: [] });
    expect(s.seen.lostOnReplace).toBe(true);
    expect(lookupLatest(s, "A2").lastLookup?.found).toBe(false);
    expect(lookupLatest(s, "A2").seen.missOnOtherServer).toBe(false);
  });

  it("replacing the server that does not hold the latest order is not a loss", () => {
    const s = replaceServer(placeOrder(createInitialState(), "A"), "B");
    expect(s.seen.lostOnReplace).toBe(false);
  });

  it("moving to database migrates existing orders", () => {
    let s = placeOrder(createInitialState(), "A");
    s = placeOrder(s, "B");
    s = moveToDatabase(s);
    expect(s.mode).toBe("database");
    expect(s.database).toEqual(["don-1", "don-2"]);
    expect(s.servers.every((x) => x.localOrders.length === 0)).toBe(true);
  });

  it("database orders are visible everywhere", () => {
    let s = moveToDatabase(createInitialState());
    s = placeOrder(s, "A");
    expect(s.database).toEqual(["don-1"]);
    const onB = lookupLatest(s, "B");
    expect(onB.lastLookup).toEqual({
      serverId: "B",
      orderId: "don-1",
      found: true,
    });
    expect(onB.seen.foundOnOtherServer).toBe(true);
    expect(lookupLatest(s, "A").seen.foundOnOtherServer).toBe(false);
  });

  it("replacing a server keeps database orders", () => {
    let s = moveToDatabase(createInitialState());
    s = replaceServer(placeOrder(s, "A"), "A");
    expect(s.database).toEqual(["don-1"]);
    expect(s.seen.keptOnReplace).toBe(true);
    expect(s.seen.lostOnReplace).toBe(false);
    expect(lookupLatest(s, "A2").lastLookup?.found).toBe(true);
  });

  it("server ids never repeat", () => {
    let s = createInitialState();
    const ids = new Set<string>(s.servers.map((x) => x.id));
    for (const target of ["A", "B", "A2", "B2", "A3"]) {
      s = replaceServer(s, target);
      for (const x of s.servers) ids.add(x.id);
    }
    expect(ids.size).toBe(7);
    expect(s.servers.map((x) => x.id)).toEqual(["A4", "B3"]);
  });

  it("lookup with no orders and unknown server ids are no-ops", () => {
    const s = createInitialState();
    expect(lookupLatest(s, "A")).toEqual(s);
    expect(placeOrder(s, "Z")).toEqual(s);
    expect(replaceServer(s, "Z")).toEqual(s);
  });

  it("is not mutated", () => {
    const s = createInitialState();
    const snap = structuredClone(s);
    const p = placeOrder(s, "A");
    lookupLatest(p, "B");
    replaceServer(p, "A");
    moveToDatabase(p);
    expect(s).toEqual(snap);
    expect(p.servers[0].localOrders).toEqual(["don-1"]);
  });
});
