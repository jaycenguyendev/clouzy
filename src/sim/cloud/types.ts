export interface SideFlow {
  capacity: number;
  served: number;
  dropped: number;
  idle: number;
}

export interface CloudCompareState {
  time: number;
  demand: number;
  cloudCapacity: number;
  adjustSince: number | null;
  onprem: SideFlow;
  cloud: SideFlow;
  cost: { onprem: number; cloud: number };
  seenLow: boolean;
  seenHigh: boolean;
}
