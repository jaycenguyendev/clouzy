import type {
  NodeStatus,
  Orientation,
  SceneEdge,
  SceneModel,
  SceneNode,
} from "@/scene/types";
import type { RdsState } from "./types";

export type RdsStep = "local" | "replace" | "database" | "done";

const FRAMES = {
  wide: {
    width: 800,
    height: 500,
    clients: { x: 80, y: 250 },
    servers: [
      { x: 360, y: 140 },
      { x: 360, y: 360 },
    ],
    data: { x: 660, y: 250 },
  },
  tall: {
    width: 400,
    height: 520,
    clients: { x: 200, y: 60 },
    servers: [
      { x: 100, y: 230 },
      { x: 300, y: 230 },
    ],
    data: { x: 200, y: 430 },
  },
} as const;

export function layoutRds(
  s: RdsState,
  step: RdsStep,
  orientation: Orientation = "wide",
): SceneModel {
  const frame = FRAMES[orientation];
  const nodes: SceneNode[] = [
    {
      id: "clients",
      kind: "clients",
      ...frame.clients,
      status: "idle",
      load: 0,
    },
  ];
  const edges: SceneEdge[] = [];

  s.servers.forEach((server, k) => {
    const status: NodeStatus = server.localOrders.length > 0 ? "busy" : "idle";
    nodes.push({
      id: server.id,
      kind: "instance",
      ...frame.servers[k],
      status,
      load: 0,
      label: String(server.localOrders.length),
    });
    edges.push({
      id: `clients-${server.id}`,
      from: "clients",
      to: server.id,
      active: true,
    });
  });

  if (s.mode === "database") {
    nodes.push({
      id: "database",
      kind: "database",
      ...frame.data,
      status: s.database.length > 0 ? "busy" : "idle",
      load: 0,
      label: String(s.database.length),
    });
    for (const server of s.servers) {
      edges.push({
        id: `${server.id}-database`,
        from: server.id,
        to: "database",
        active: true,
      });
    }
  } else if (step === "database") {
    nodes.push({
      id: "slot-database",
      kind: "slot",
      slotFor: "database",
      ...frame.data,
      status: "idle",
      load: 0,
    });
  }

  return {
    orientation,
    width: frame.width,
    height: frame.height,
    nodes,
    edges,
  };
}
