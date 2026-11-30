import type { ChapterSlug, Lens } from "@/lib/types";
import type { InstanceType } from "@/sim/ec2/constants";
import type { Ec2Step } from "@/sim/ec2/layout";
import type { Ec2Status } from "@/sim/ec2/types";
import type { ScalingStep } from "@/sim/scaling/layout";

export type PerLens<T> = Record<Lens, T>;

export interface ChapterMeta {
  slug: ChapterSlug;
  order: number;
  title: PerLens<string>;
  available: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: PerLens<string>;
  options: { id: string; label: PerLens<string> }[];
  correctId: string;
  feedback: { correct: PerLens<string>; wrong: PerLens<string> };
}

export interface BaseChapterContent<Step extends string> {
  hook: PerLens<string>;
  steps: PerLens<Record<Step, string>>;
  hints: PerLens<Partial<Record<Step, string>>>;
  explanation: PerLens<string[]>;
  quiz: QuizQuestion[];
  sources: string[];
  success: PerLens<string>;
}

export interface ScalingContent extends BaseChapterContent<ScalingStep> {
  ui: {
    trafficLabel: PerLens<string>;
    autoScalingLabel: PerLens<string>;
    paletteLb: PerLens<string>;
    paletteInstance: PerLens<string>;
    slotLabels: PerLens<Record<"loadBalancer" | "instance", string>>;
  };
}

export type CloudStep = "quiet" | "busy" | "done";

export type CloudSide = "onprem" | "cloud";

export interface CloudContent extends BaseChapterContent<CloudStep> {
  ui: {
    demandLabel: PerLens<string>;
    costLabel: PerLens<string>;
    sideTitle: PerLens<Record<CloudSide, string>>;
    clients: PerLens<string>;
    capacity: PerLens<(n: number) => string>;
    idle: PerLens<(n: number) => string>;
    dropped: PerLens<(n: number) => string>;
    adjusting: PerLens<string>;
    meter: PerLens<string>;
  };
}

export type { Ec2Step } from "@/sim/ec2/layout";

export interface Ec2Content extends BaseChapterContent<Ec2Step> {
  ui: {
    sizePickerLabel: PerLens<string>;
    sizeName: PerLens<Record<InstanceType, string>>;
    vcpu: PerLens<(n: number) => string>;
    memory: PerLens<(n: number) => string>;
    relativePrice: PerLens<(n: number) => string>;
    actions: PerLens<{ launch: string; stop: string; start: string }>;
    statusLabel: PerLens<string>;
    status: PerLens<Record<Ec2Status, string>>;
    trafficLabel: PerLens<string>;
    costLabel: PerLens<string>;
    pricingLink: PerLens<string>;
    pricingUrl: string;
    clients: PerLens<string>;
    emptySlot: PerLens<string>;
    served: PerLens<(n: number) => string>;
    dropped: PerLens<(n: number) => string>;
    remaining: PerLens<(sec: number) => string>;
    needBigger: PerLens<(traffic: number, capacity: number) => string>;
    pickBigger: PerLens<string>;
    tooMuchTraffic: PerLens<(maxCapacity: number) => string>;
    oversized: PerLens<string>;
  };
}
