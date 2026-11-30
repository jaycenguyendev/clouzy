import type { ChapterSlug, Lens } from "@/lib/types";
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

export interface ScalingContent {
  hook: PerLens<string>;
  steps: PerLens<Record<ScalingStep, string>>;
  explanation: PerLens<string[]>;
  quiz: QuizQuestion[];
  sources: string[];
  ui: {
    toggleLabel: PerLens<string>;
    trafficLabel: PerLens<string>;
    autoScalingLabel: PerLens<string>;
    paletteLb: PerLens<string>;
    paletteInstance: PerLens<string>;
    success: PerLens<string>;
    lowTrafficHint: PerLens<string>;
    next: string;
  };
}
