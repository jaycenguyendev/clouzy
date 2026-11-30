export type InstanceType = 'm5.large' | 'm5.xlarge' | 'm5.2xlarge';

export const INSTANCE_SPECS: Record<
  InstanceType,
  { vcpu: number; memoryGiB: number; capacityRps: number; relativePrice: number }
> = {
  'm5.large': { vcpu: 2, memoryGiB: 8, capacityRps: 15, relativePrice: 1 },
  'm5.xlarge': { vcpu: 4, memoryGiB: 16, capacityRps: 30, relativePrice: 2 },
  'm5.2xlarge': { vcpu: 8, memoryGiB: 32, capacityRps: 60, relativePrice: 4 },
};

export const LAUNCH_SEC = 60;
export const STOP_SEC = 30;
export const GOAL_RPS = 25;
export const MAX_TRAFFIC_RPS = 80;
export { MAX_FRAME_SIM_SEC, TIME_SCALE } from '@/lib/simClock';
