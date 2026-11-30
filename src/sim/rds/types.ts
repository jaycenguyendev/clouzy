export interface AppServer {
  id: string;
  localOrders: string[];
}

export interface RdsState {
  servers: [AppServer, AppServer];
  mode: "local" | "database";
  database: string[];
  nextOrder: number;
  nextServer: number;
  lastOrderServer: string | null;
  lastLookup: { serverId: string; orderId: string; found: boolean } | null;
  seen: {
    missOnOtherServer: boolean;
    lostOnReplace: boolean;
    foundOnOtherServer: boolean;
    keptOnReplace: boolean;
  };
}
