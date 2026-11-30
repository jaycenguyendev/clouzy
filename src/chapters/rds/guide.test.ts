import { describe, expect, it } from "vitest";
import type { RdsAction } from "@/content/types";
import { createInitialState, moveToDatabase } from "@/sim/rds/engine";
import type { RdsState } from "@/sim/rds/types";
import { applyAction, nextAction, rdsStep } from "./guide";

const ACTIONS: RdsAction[] = ["order", "lookup", "replace"];

function run(s: RdsState, actions: RdsAction[]) {
  return actions.reduce(applyAction, s);
}

function* sequences(length: number): Generator<RdsAction[]> {
  if (length === 0) {
    yield [];
    return;
  }
  for (const head of sequences(length - 1)) for (const a of ACTIONS) yield [...head, a];
}

describe("rds guide", () => {
  it("copy order walks local, placeDb, shared, done", () => {
    let s = createInitialState();
    expect(rdsStep(s)).toBe("local");
    s = run(s, ["order", "lookup", "replace"]);
    expect(rdsStep(s)).toBe("placeDb");
    s = moveToDatabase(s);
    expect(rdsStep(s)).toBe("shared");
    s = run(s, ["order", "lookup", "replace"]);
    expect(rdsStep(s)).toBe("done");
  });

  it("buttons act on slots, so A keeps working after it is replaced", () => {
    const s = run(createInitialState(), ["replace", "replace", "order"]);
    expect(s.servers[0].id).toBe("A3");
    expect(s.servers[0].localOrders).toEqual(["don-1"]);
  });

  it("names the next action for tricky orders", () => {
    expect(nextAction(createInitialState())).toBe("order");
    expect(nextAction(run(createInitialState(), ["lookup", "replace"]))).toBe("order");
    expect(nextAction(run(createInitialState(), ["order"]))).toBe("lookup");
    expect(nextAction(run(createInitialState(), ["order", "replace"]))).toBe("order");
    expect(nextAction(run(createInitialState(), ["order", "lookup"]))).toBe("replace");
    expect(nextAction(run(createInitialState(), ["order", "replace", "order"]))).toBe("lookup");
    const shared = moveToDatabase(run(createInitialState(), ["order", "lookup", "replace"]));
    expect(nextAction(shared)).toBe("order");
    expect(nextAction(run(shared, ["order"]))).toBe("lookup");
    expect(nextAction(run(shared, ["order", "lookup"]))).toBe("replace");
    expect(nextAction(run(shared, ["order", "lookup", "replace"]))).toBeNull();
    expect(nextAction(run(createInitialState(), ["order", "lookup", "replace"]))).toBeNull();
  });

  it("following the hint from any reachable state finishes the step", () => {
    for (let n = 0; n <= 6; n++) {
      for (const seq of sequences(n)) {
        for (const start of [createInitialState(), moveToDatabase(run(createInitialState(), ["order", "lookup", "replace"]))]) {
          let s = run(start, seq);
          const from = rdsStep(s);
          if (from !== "local" && from !== "shared") continue;
          for (let i = 0; i < 4 && rdsStep(s) === from; i++) {
            const action = nextAction(s);
            expect(action, `${from} after ${seq.join(",")}`).not.toBeNull();
            s = applyAction(s, action!);
          }
          expect(rdsStep(s), `${from} after ${seq.join(",")}`).not.toBe(from);
        }
      }
    }
  });
});
