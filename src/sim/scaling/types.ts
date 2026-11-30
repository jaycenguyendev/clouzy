export type InstanceStatus = 'pending' | 'healthy' | 'draining';

export interface Instance {
  id: string;
  status: InstanceStatus;
  readyAt: number;
  drainEndsAt: number | null;
  launchedBy: 'user' | 'asg';
}

export interface FlowStats {
  servedRps: number;
  droppedRps: number;
  perInstanceLoad: Record<string, number>;
}

export interface ScalingState {
  time: number;
  trafficRps: number;
  hasLoadBalancer: boolean;
  autoScaling: boolean;
  instances: Instance[];
  highSince: number | null;
  lowSince: number | null;
  scaledOutOnce: boolean;
  nextId: number;
  flow: FlowStats;
}
