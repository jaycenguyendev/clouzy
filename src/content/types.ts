import type { ChapterSlug, Lens, Track } from "@/lib/types";
import type { InstanceType } from "@/sim/ec2/constants";
import type { Ec2Step } from "@/sim/ec2/layout";
import type { Ec2Status } from "@/sim/ec2/types";
import type { ScalingStep } from "@/sim/scaling/layout";
import type { RdsStep } from "@/sim/rds/layout";
import type { S3Step } from "@/sim/s3/layout";
import type { S3File } from "@/sim/s3/types";
import type { AzStep } from "@/sim/az/layout";
import type { ZoneId } from "@/sim/az/types";

export type PerLens<T> = Record<Lens, T>;

export interface SiteContent {
  siteName: string;
  description: string;
  landing: {
    titleLead: string;
    titleHighlight: string;
    eyebrow: string;
    lead: string;
    cta: string;
    quote: string;
    quoteSmall: string;
    continueLink: string;
    doors: Record<Track, { title: string; description: string }>;
    doorsSub: Record<Track, string>;
    scrollHint: string;
    footnote: string;
    ghostWord: string;
  };
  journey: { heading: string; comingSoon: string };
  header: { changeTrack: string };
  languageSwitch: { label: string; names: Record<'en' | 'vi', string> };
  chapter: {
    chooseTrack: string;
    lensSwitch: string;
    lensNames: Record<Lens, string>;
    eyebrow: string;
    nextChapter(order: number, title: string): string;
    toSummary: string;
    backToJourney: string;
    quizPrompt: string;
    progress(step: number, total: number): string;
    progressTitle: string;
    locked: { title(questions: number): string; body(steps: number): string; quizGoal(questions: number): string };
  };
  viBanner: { text: string; dismiss: string };
  notFound: { title: string; body: string; home: string; vietnamese: string };
}

export interface NodeLabels {
  clients: string;
  loadBalancer: string;
  instance(id: string): string;
  pending: string;
  overloaded: string;
  draining: string;
  load(percent: number): string;
}

export type SceneContent = Record<Lens, NodeLabels>;

export interface SummaryContent {
  heading: PerLens<string>;
  intro: PerLens<string>;
  loading: string;
  congrats: PerLens<string>;
  hostingLine: string;
  journeyLink: string;
  parts: {
    users: PerLens<string>;
    region: PerLens<string>;
    zone: PerLens<{ a: string; b: string }>;
    loadBalancer: PerLens<string>;
    autoScaling: PerLens<string>;
    instance: PerLens<string>;
    dbPrimary: PerLens<string>;
    dbStandby: PerLens<string>;
    storage: PerLens<string>;
  };
}

export interface ChapterMeta {
  slug: ChapterSlug;
  order: number;
  title: PerLens<string>;
  titleAccent?: PerLens<string>;
  available: boolean;
}

export type ChaptersContent = ChapterMeta[];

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
  goals: PerLens<Record<Exclude<Step, "done">, string>>;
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
    resizeNeutral: PerLens<string>;
    tooMuchTraffic: PerLens<(maxCapacity: number) => string>;
    oversized: PerLens<string>;
  };
}

export type { S3Step } from "@/sim/s3/layout";

export interface S3Content extends BaseChapterContent<S3Step> {
  ui: {
    files: S3File[];
    fileName: PerLens<Record<string, string>>;
    trayLabel: PerLens<string>;
    bucketName: PerLens<string>;
    bucketTarget: PerLens<string>;
    ticketsLabel: PerLens<string>;
    noTickets: PerLens<string>;
    keyLabel: PerLens<string>;
    urlLabel: PerLens<string>;
    privateNote: PerLens<string>;
    overwritten: PerLens<(writes: number) => string>;
    retrieve: PerLens<(name: string) => string>;
    retrieved: PerLens<(name: string) => string>;
    lockedTickets: PerLens<string>;
    retrieveButton: PerLens<string>;
    pickFileFirst: PerLens<string>;
  };
}

export type { RdsStep } from "@/sim/rds/layout";

export type RdsAction = "order" | "lookup" | "replace";

export type RdsSlot = "A" | "B";

export interface RdsContent extends BaseChapterContent<RdsStep> {
  ui: {
    actions: PerLens<Record<RdsAction, string>>;
    next: PerLens<Record<"local" | "shared", Record<RdsAction, string>>>;
    goals: PerLens<Record<"local" | "shared", [string, string]>>;
    trayLabel: PerLens<string>;
    paletteLabel: PerLens<string>;
    slotLabel: PerLens<string>;
    clients: PerLens<string>;
    serverName: PerLens<(slot: RdsSlot, generation: number) => string>;
    localBook: PerLens<(count: number) => string>;
    stateless: PerLens<string>;
    databaseName: PerLens<string>;
    databaseBook: PerLens<(count: number) => string>;
    standby: PerLens<[string, string]>;
    orderName: PerLens<(orderId: string) => string>;
    event: {
      placed: PerLens<(server: string, order: string, shared: boolean) => string>;
      found: PerLens<(server: string, order: string) => string>;
      missing: PerLens<(server: string, order: string) => string>;
      replaced: PerLens<(oldServer: string, newServer: string, lost: number) => string>;
      moved: PerLens<(count: number) => string>;
    };
  };
}

export type { AzStep } from "@/sim/az/layout";

export type AzAction = "fail" | "restore";

export interface AzRegionStop {
  code: string;
  name: PerLens<string>;
}

export interface AzContent extends BaseChapterContent<AzStep> {
  ui: {
    actions: PerLens<Record<AzAction, string>>;
    acknowledge: PerLens<string>;
    trayLabel: PerLens<string>;
    hints: PerLens<{ restore: string; pickFirst: string; oneZone: string }>;
    goals: PerLens<[string, string]>;
    slotLabel: PerLens<Record<ZoneId, string>>;
    zoneName: PerLens<Record<ZoneId, string>>;
    zoneSteps: PerLens<Record<"failAgain" | "region", (zone: ZoneId) => string>>;
    instanceName: PerLens<(id: string) => string>;
    zoneDown: PerLens<string>;
    regionName: PerLens<string>;
    lbName: PerLens<string>;
    flow: PerLens<(served: number, total: number) => string>;
    event: {
      failed: PerLens<(zone: ZoneId, served: number, total: number) => string>;
      restored: PerLens<(zone: ZoneId) => string>;
      moved: PerLens<(id: string, zone: ZoneId) => string>;
      sameZone: PerLens<(id: string, zone: ZoneId) => string>;
    };
    regionMap: {
      title: PerLens<string>;
      note: PerLens<string>;
      here: PerLens<string>;
      regions: AzRegionStop[];
    };
  };
}

export interface SiteBundle {
  site: SiteContent;
  chapters: ChaptersContent;
  scene: SceneContent;
  summary: SummaryContent;
  scaling: ScalingContent;
  cloud: CloudContent;
  ec2: Ec2Content;
  s3: S3Content;
  rds: RdsContent;
  az: AzContent;
}
