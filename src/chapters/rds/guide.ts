import type { RdsAction, RdsStep } from "@/content/types";
import { lookupLatest, orderId, placeOrder, replaceServer } from "@/sim/rds/engine";
import type { RdsState } from "@/sim/rds/types";

export function rdsStep(s: RdsState): RdsStep {
  if (s.mode === "local") {
    return s.seen.missOnOtherServer && s.seen.lostOnReplace ? "placeDb" : "local";
  }
  return s.seen.foundOnOtherServer && s.seen.keptOnReplace ? "done" : "shared";
}

// Buttons are bound to slots, not server ids: replacing A renames it to A2, but the copy keeps saying "A".
export function applyAction(s: RdsState, action: RdsAction): RdsState {
  if (action === "order") return placeOrder(s, s.servers[0].id);
  if (action === "lookup") return lookupLatest(s, s.servers[1].id);
  return replaceServer(s, s.servers[0].id);
}

function latestOrder(s: RdsState): string | null {
  return s.nextOrder > 1 ? orderId(s.nextOrder - 1) : null;
}

// Orders only enter through slot A, so "A holds the latest order" is the precondition for both lessons
// of a step; when the latest order was lost or A was replaced since, the only way forward is a new order.
function aHoldsLatest(s: RdsState): boolean {
  const latest = latestOrder(s);
  if (latest === null) return false;
  if (s.mode === "local") return s.servers[0].localOrders.includes(latest);
  return s.lastOrderServer === s.servers[0].id && s.database.includes(latest);
}

export function nextAction(s: RdsState): RdsAction | null {
  const step = rdsStep(s);
  if (step !== "local" && step !== "shared") return null;
  const [crossServer, survivesReplace] =
    step === "local"
      ? [s.seen.missOnOtherServer, s.seen.lostOnReplace]
      : [s.seen.foundOnOtherServer, s.seen.keptOnReplace];
  if (!aHoldsLatest(s)) return "order";
  return crossServer ? (survivesReplace ? null : "replace") : "lookup";
}
