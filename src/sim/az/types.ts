export type ZoneId = 'a' | 'b' | 'c';

export interface AzInstance {
  id: string;
  zone: ZoneId;
}

export interface AzState {
  zonesUp: Record<ZoneId, boolean>;
  instances: AzInstance[];
  flow: { served: number; dropped: number };
  seen: { outage: boolean; survived: boolean };
}
