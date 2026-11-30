import type { InstanceType } from './constants';

export type Ec2Status = 'none' | 'pending' | 'running' | 'stopping' | 'stopped';

export interface Ec2State {
  time: number;
  type: InstanceType;
  status: Ec2Status;
  readyAt: number | null;
  stoppedAt: number | null;
  trafficRps: number;
  flow: { served: number; dropped: number };
  cost: number;
  notice: 'stopFirst' | null;
}
