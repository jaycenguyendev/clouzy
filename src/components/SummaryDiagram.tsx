"use client";

import { useState, type ReactNode } from "react";
import { LensToggle } from "@/components/LensToggle";
import type { SummaryContent } from "@/content/types";
import { useContent } from "@/lib/LocaleProvider";
import { useProgress } from "@/lib/ProgressProvider";
import { CHAPTER_SLUGS, type ChapterSlug, type Lens } from "@/lib/types";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Morph } from "@/scene/Morph";
import type { Orientation } from "@/scene/types";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

type NodeId = "users" | "alb" | "ec2a" | "ec2b" | "dbPrimary" | "dbStandby" | "storage";
type Box = { x: number; y: number; w: number; h: number };

interface SummaryLayout {
  width: number;
  height: number;
  region: Box;
  zones: { a: Box; b: Box };
  autoScaling: Box;
  nodes: Record<NodeId, { x: number; y: number }>;
}

const LAYOUTS: Record<Orientation, SummaryLayout> = {
  wide: {
    width: 820,
    height: 470,
    region: { x: 116, y: 12, w: 696, h: 446 },
    zones: { a: { x: 280, y: 30, w: 340, h: 192 }, b: { x: 280, y: 238, w: 340, h: 192 } },
    autoScaling: { x: 310, y: 62, w: 160, h: 350 },
    nodes: {
      users: { x: 56, y: 225 },
      alb: { x: 200, y: 235 },
      ec2a: { x: 390, y: 126 },
      ec2b: { x: 390, y: 326 },
      dbPrimary: { x: 545, y: 126 },
      dbStandby: { x: 545, y: 326 },
      storage: { x: 716, y: 225 },
    },
  },
  tall: {
    width: 340,
    height: 720,
    region: { x: 8, y: 86, w: 324, h: 626 },
    zones: { a: { x: 20, y: 196, w: 144, h: 364 }, b: { x: 176, y: 196, w: 144, h: 364 } },
    autoScaling: { x: 28, y: 232, w: 284, h: 128 },
    nodes: {
      users: { x: 170, y: 30 },
      alb: { x: 170, y: 140 },
      ec2a: { x: 92, y: 284 },
      ec2b: { x: 248, y: 284 },
      dbPrimary: { x: 92, y: 452 },
      dbStandby: { x: 248, y: 452 },
      storage: { x: 170, y: 630 },
    },
  },
};

const EDGES: [NodeId, NodeId, boolean?][] = [
  ["users", "alb"],
  ["alb", "ec2a"],
  ["alb", "ec2b"],
  ["ec2a", "dbPrimary"],
  ["ec2b", "dbPrimary"],
  ["dbPrimary", "dbStandby", true],
];

function Label({ y, text, lens, x = 0, anchor = "middle", tone = "text" }: {
  y: number;
  text: string;
  lens: Lens;
  x?: number;
  anchor?: "start" | "middle";
  tone?: "text" | "muted";
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={12}
      fontFamily={lens === "tech" ? MONO : undefined}
      className={tone === "text" ? "fill-text font-semibold" : "fill-muted"}
      stroke="var(--surface)"
      strokeWidth={4}
      paintOrder="stroke"
    >
      {text}
    </text>
  );
}

function Part({ chapter, lit, children }: { chapter: ChapterSlug; lit: boolean; children: ReactNode }) {
  return (
    <g
      data-chapter={chapter}
      data-lit={lit}
      className="motion-safe:transition-[opacity,filter] motion-safe:duration-500"
      style={{
        opacity: lit ? 1 : 0.3,
        filter: lit ? "drop-shadow(0 0 6px color-mix(in srgb, var(--glow) 45%, transparent))" : undefined,
      }}
    >
      {children}
    </g>
  );
}

function Frame({ box, lens, label, dash, radius, fill }: {
  box: Box;
  lens: Lens;
  label: string;
  dash: string;
  radius: number;
  fill?: boolean;
}) {
  return (
    <g pointerEvents="none">
      <rect
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx={radius}
        className={`${fill ? "fill-surface-2" : "fill-none"} ${lens === "tech" ? "stroke-tech" : "stroke-nontech"}`}
        fillOpacity={0.2}
        strokeOpacity={0.6}
        strokeWidth={2}
        strokeDasharray={lens === "tech" ? dash : undefined}
      />
      <Label x={box.x + 12} y={box.y + 20} text={label} lens={lens} anchor="start" />
    </g>
  );
}

function UsersArt({ lens }: { lens: Lens }) {
  if (lens === "tech") {
    return (
      <g>
        <rect x={-30} y={-22} width={60} height={44} rx={10} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
        <circle r={12} className="fill-none stroke-tech" strokeWidth={2} />
        <path d="M-12 0 H12 M0 -12 C 7 -5 7 5 0 12 C -7 5 -7 -5 0 -12" className="fill-none stroke-tech" strokeWidth={2} />
      </g>
    );
  }
  const shirts = ["var(--shirt-1)", "var(--shirt-2)", "var(--shirt-3)"];
  return (
    <g>
      {[-18, 0, 18].map((dx, i) => (
        <g key={dx} transform={`translate(${dx},${i === 1 ? -4 : 4})`}>
          <circle r={8} cy={-14} fill="var(--skin)" />
          <rect x={-9} y={-5} width={18} height={24} rx={8} fill={shirts[i]} />
        </g>
      ))}
    </g>
  );
}

function LoadBalancerArt({ lens }: { lens: Lens }) {
  if (lens === "tech") {
    return (
      <g>
        <rect x={-30} y={-22} width={60} height={44} rx={10} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
        <path d="M-14 0 H2 M2 0 L14 -11 M2 0 L14 0 M2 0 L14 11" className="fill-none stroke-tech" strokeWidth={2.5} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <circle cy={-12} r={10} fill="var(--skin)" />
      <path d="M-11 -14 A11 11 0 0 1 11 -14" className="fill-none stroke-nontech" strokeWidth={3} />
      <rect x={-14} y={0} width={28} height={20} rx={9} className="fill-nontech" />
    </g>
  );
}

function InstanceArt({ lens }: { lens: Lens }) {
  if (lens === "tech") {
    return (
      <g>
        <rect x={-32} y={-22} width={64} height={44} rx={8} fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
        <g className="fill-none stroke-tech" strokeWidth={2}>
          <rect x={-22} y={-13} width={44} height={10} rx={2} />
          <rect x={-22} y={3} width={44} height={10} rx={2} />
        </g>
      </g>
    );
  }
  return (
    <g>
      <path d="M-34 -10 L0 -28 L34 -10 Z" className="fill-nontech" />
      <rect x={-30} y={-10} width={60} height={32} rx={7} fill="var(--kitchen)" className="stroke-nontech" strokeWidth={2.5} />
      <circle cx={-10} cy={6} r={4} className="fill-nontech" />
      <circle cx={10} cy={6} r={4} className="fill-nontech" opacity={0.7} />
    </g>
  );
}

function DatabaseArt({ lens, standby }: { lens: Lens; standby?: boolean }) {
  const dash = standby ? "5 4" : undefined;
  if (lens === "tech") {
    return (
      <g strokeDasharray={dash}>
        <path d="M-24 -14 V14 A24 8 0 0 0 24 14 V-14" fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
        <ellipse cy={-14} rx={24} ry={8} fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={2.5} />
        <path d="M-24 0 A24 8 0 0 0 24 0" className="fill-none stroke-tech" strokeWidth={1.5} />
      </g>
    );
  }
  return (
    <g strokeDasharray={dash}>
      <path
        d="M0 -14 C -9 -19 -21 -19 -28 -14 V14 C -21 9 -9 9 0 14 C 9 9 21 9 28 14 V-14 C 21 -19 9 -19 0 -14 Z"
        fill={standby ? "var(--kitchen)" : "var(--paper)"}
        className="stroke-nontech"
        strokeWidth={2}
      />
      <line x1={0} x2={0} y1={-14} y2={14} className="stroke-nontech" strokeWidth={1.5} />
    </g>
  );
}

function StorageArt({ lens }: { lens: Lens }) {
  if (lens === "tech") {
    return (
      <g>
        <path d="M-34 -18 H34 L26 24 H-26 Z" fill="var(--tech-surface)" className="stroke-tech" strokeWidth={2.5} />
        <ellipse cy={-18} rx={34} ry={8} fill="var(--tech-surface-2)" className="stroke-tech" strokeWidth={2.5} />
      </g>
    );
  }
  return (
    <g>
      <path d="M-42 -8 L0 -32 L42 -8 Z" className="fill-nontech" />
      <rect x={-36} y={-8} width={72} height={34} rx={7} fill="var(--kitchen)" className="stroke-nontech" strokeWidth={2.5} />
      <line x1={-26} x2={26} y1={9} y2={9} className="stroke-nontech" strokeOpacity={0.45} strokeWidth={3} />
    </g>
  );
}

const CAPTION_Y: Record<NodeId, number> = {
  users: 40,
  alb: 40,
  ec2a: 40,
  ec2b: 40,
  dbPrimary: 40,
  dbStandby: 40,
  storage: 44,
};

function nodeArt(P: SummaryContent["parts"], id: NodeId, lens: Lens): { art: ReactNode; label: string } {
  switch (id) {
    case "users":
      return { art: <UsersArt lens={lens} />, label: P.users[lens] };
    case "alb":
      return { art: <LoadBalancerArt lens={lens} />, label: P.loadBalancer[lens] };
    case "ec2a":
    case "ec2b":
      return { art: <InstanceArt lens={lens} />, label: P.instance[lens] };
    case "dbPrimary":
      return { art: <DatabaseArt lens={lens} />, label: P.dbPrimary[lens] };
    case "dbStandby":
      return { art: <DatabaseArt lens={lens} standby />, label: P.dbStandby[lens] };
    case "storage":
      return { art: <StorageArt lens={lens} />, label: P.storage[lens] };
  }
}

const NODE_CHAPTER: Record<NodeId, ChapterSlug | null> = {
  users: null,
  alb: "scaling",
  ec2a: "ec2",
  ec2b: "ec2",
  dbPrimary: "rds",
  dbStandby: "rds",
  storage: "s3",
};

function Diagram({ lens, completed, orientation }: { lens: Lens; completed: ChapterSlug[]; orientation: Orientation }) {
  const C = useContent().summary;
  const P = C.parts;
  const layout = LAYOUTS[orientation];
  const lit = (slug: ChapterSlug) => completed.includes(slug);
  const accent = lens === "tech" ? "stroke-tech" : "stroke-nontech";

  const node = (id: NodeId) => {
    const { x, y } = layout.nodes[id];
    const { art, label } = nodeArt(P, id, lens);
    const morph = (
      <Morph id={id} x={x} y={y} lens={lens}>
        {art}
        <Label y={CAPTION_Y[id]} text={label} lens={lens} />
      </Morph>
    );
    const chapter = NODE_CHAPTER[id];
    return chapter ? (
      <Part key={id} chapter={chapter} lit={lit(chapter)}>
        {morph}
      </Part>
    ) : (
      <g key={id}>{morph}</g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width="100%"
      role="img"
      aria-label={C.heading[lens]}
      data-orientation={orientation}
      className="block h-auto"
    >
      <Part chapter="cloud" lit={lit("cloud")}>
        <Frame box={layout.region} lens={lens} label={P.region[lens]} dash="10 8" radius={24} />
      </Part>
      {(["a", "b"] as const).map((zone) => (
        <Part key={zone} chapter="az" lit={lit("az")}>
          <Frame box={layout.zones[zone]} lens={lens} label={P.zone[lens][zone]} dash="6 6" radius={lens === "tech" ? 16 : 8} fill />
        </Part>
      ))}
      <g className={accent} strokeOpacity={0.45} strokeWidth={2} aria-hidden>
        {EDGES.map(([from, to, dashed]) => {
          const a = layout.nodes[from];
          const b = layout.nodes[to];
          return (
            <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeDasharray={dashed ? "5 5" : undefined} />
          );
        })}
      </g>
      <Part chapter="scaling" lit={lit("scaling")}>
        <rect
          x={layout.autoScaling.x}
          y={layout.autoScaling.y}
          width={layout.autoScaling.w}
          height={layout.autoScaling.h}
          rx={14}
          className={`fill-none ${accent}`}
          strokeWidth={2}
          strokeDasharray="4 6"
        />
        <Label
          y={layout.autoScaling.y + layout.autoScaling.h - 10}
          x={layout.autoScaling.x + layout.autoScaling.w / 2}
          text={P.autoScaling[lens]}
          lens={lens}
          tone="muted"
        />
      </Part>
      {(Object.keys(layout.nodes) as NodeId[]).map(node)}
    </svg>
  );
}

function SummaryBody({ initialLens, completed }: { initialLens: Lens; completed: ChapterSlug[] }) {
  const { site, summary: C } = useContent();
  const [lens, setLens] = useState<Lens>(initialLens);
  const orientation: Orientation = useMediaQuery("(max-width: 639px)") ? "tall" : "wide";
  const allDone = CHAPTER_SLUGS.every((slug) => completed.includes(slug));

  return (
    <main data-lens={lens} className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-[clamp(1.875rem,3.4vw,2.875rem)] font-medium leading-[1.1]">{C.heading[lens]}</h1>
        <LensToggle lens={lens} onChange={setLens} label={site.chapter.lensSwitch} names={site.chapter.lensNames} />
      </div>
      <p className="max-w-2xl text-[15px] leading-[1.7] text-muted">{C.intro[lens]}</p>
      {allDone && (
        <p className="card-line border-glow px-4 py-3 font-display text-lg italic text-glow shadow-[0_0_0_1px_var(--glow),0_20px_40px_-20px_color-mix(in_srgb,var(--glow)_45%,transparent)]">{C.congrats[lens]}</p>
      )}
      <div className="stage p-2 sm:p-4">
        <Diagram lens={lens} completed={completed} orientation={orientation} />
      </div>
      <p className="eyebrow text-center text-muted">{C.hostingLine}</p>
    </main>
  );
}

export function SummaryDiagram() {
  const C = useContent().summary;
  const { progress, hydrated } = useProgress();
  if (!hydrated) {
    return (
      <main data-state="loading" aria-busy className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
        <span className="sr-only">{C.loading}</span>
        <span aria-hidden className="h-9 w-72 max-w-full rounded-full bg-surface-2 motion-safe:animate-pulse" />
        <span aria-hidden className="aspect-[340/720] w-full rounded-[1.75rem] border border-line bg-surface motion-safe:animate-pulse sm:aspect-[820/470]" />
      </main>
    );
  }
  return <SummaryBody initialLens={progress.track ?? "nontech"} completed={progress.completed} />;
}
