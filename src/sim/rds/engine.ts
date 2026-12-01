import type { AppServer, RdsState } from "./types";

export const orderId = (n: number) => `ord-${n}`;

export function createInitialState(): RdsState {
  return {
    servers: [
      { id: "A", localOrders: [] },
      { id: "B", localOrders: [] },
    ],
    mode: "local",
    database: [],
    nextOrder: 1,
    nextServer: 1,
    lastOrderServer: null,
    lastLookup: null,
    seen: {
      missOnOtherServer: false,
      lostOnReplace: false,
      foundOnOtherServer: false,
      keptOnReplace: false,
    },
  };
}

function indexOfServer(s: RdsState, serverId: string): 0 | 1 | null {
  return s.servers[0].id === serverId
    ? 0
    : s.servers[1].id === serverId
      ? 1
      : null;
}

function withServer(
  s: RdsState,
  index: 0 | 1,
  server: AppServer,
): RdsState["servers"] {
  return index === 0 ? [server, s.servers[1]] : [s.servers[0], server];
}

function latestHeldLocally(s: RdsState, latest: string): boolean {
  return s.servers.some((x) => x.localOrders.includes(latest));
}

export function placeOrder(s: RdsState, serverId: string): RdsState {
  const i = indexOfServer(s, serverId);
  if (i === null) return s;
  const id = orderId(s.nextOrder);
  const base = { ...s, nextOrder: s.nextOrder + 1, lastOrderServer: serverId };
  if (s.mode === "database") return { ...base, database: [...s.database, id] };
  const server = s.servers[i];
  return {
    ...base,
    servers: withServer(s, i, {
      ...server,
      localOrders: [...server.localOrders, id],
    }),
  };
}

export function lookupLatest(s: RdsState, serverId: string): RdsState {
  const i = indexOfServer(s, serverId);
  if (i === null || s.nextOrder === 1) return s;
  const latest = orderId(s.nextOrder - 1);
  const visible = s.mode === "database" ? s.database : s.servers[i].localOrders;
  const found = visible.includes(latest);
  const onOtherServer =
    s.lastOrderServer !== null && s.lastOrderServer !== serverId;
  return {
    ...s,
    lastLookup: { serverId, orderId: latest, found },
    seen: {
      ...s.seen,
      missOnOtherServer:
        s.seen.missOnOtherServer ||
        (s.mode === "local" &&
          !found &&
          onOtherServer &&
          latestHeldLocally(s, latest)),
      foundOnOtherServer:
        s.seen.foundOnOtherServer ||
        (s.mode === "database" && found && onOtherServer),
    },
  };
}

function nextServerId(oldId: string): string {
  const generation = Number(oldId.slice(1) || "1");
  return `${oldId[0]}${generation + 1}`;
}

export function replaceServer(s: RdsState, serverId: string): RdsState {
  const i = indexOfServer(s, serverId);
  if (i === null) return s;
  const latest = orderId(s.nextOrder - 1);
  const heldLatest =
    s.mode === "local" && s.servers[i].localOrders.includes(latest);
  const keptLatest =
    s.mode === "database" &&
    s.lastOrderServer === serverId &&
    s.database.includes(latest);
  const fresh: AppServer = { id: nextServerId(serverId), localOrders: [] };
  return {
    ...s,
    servers: withServer(s, i, fresh),
    nextServer: s.nextServer + 1,
    seen: {
      ...s.seen,
      lostOnReplace: s.seen.lostOnReplace || heldLatest,
      keptOnReplace: s.seen.keptOnReplace || keptLatest,
    },
  };
}

export function moveToDatabase(s: RdsState): RdsState {
  if (s.mode === "database") return s;
  const migrated = s.servers
    .flatMap((x) => x.localOrders)
    .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));
  return {
    ...s,
    mode: "database",
    database: [...s.database, ...migrated],
    servers: [
      { ...s.servers[0], localOrders: [] },
      { ...s.servers[1], localOrders: [] },
    ],
  };
}
