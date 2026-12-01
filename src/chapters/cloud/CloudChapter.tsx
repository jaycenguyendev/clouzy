'use client';

import { useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { ChapterAfter } from '@/components/ChapterAfter';
import { ChapterFrame } from '@/components/ChapterFrame';
import { ChapterShell } from '@/components/ChapterShell';
import { chapterProgress } from '@/lib/chapterProgress';
import type { CloudSide, CloudStep } from '@/content/types';
import { useContent, useLocale } from '@/lib/LocaleProvider';
import type { Scheduler } from '@/lib/scheduler';
import type { Lens } from '@/lib/types';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useSimLoop } from '@/lib/useSimLoop';
import { edgePath } from '@/scene/geometry';
import { Scene } from '@/scene/Scene';
import type { Orientation, SceneModel } from '@/scene/types';
import { HIGH_DEMAND, LOW_DEMAND, MAX_DEMAND } from '@/sim/cloud/constants';
import * as engine from '@/sim/cloud/engine';
import { layoutCloud } from '@/sim/cloud/layout';
import type { CloudCompareState } from '@/sim/cloud/types';
import { createCloudSkins } from './skins';

const SCENE_VIEWBOX: Record<Orientation, string> = { wide: '0 8 800 452', tall: '0 12 400 412' };
const SIDES: CloudSide[] = ['onprem', 'cloud'];
const TRAVEL_SEC = 1.4;

function titlePosition(side: CloudSide, orientation: Orientation) {
  const k = side === 'onprem' ? 0 : 1;
  return orientation === 'wide'
    ? { x: 200 + k * 400, y: 28, anchor: 'middle' as const }
    : { x: 16, y: 30 + k * 260, anchor: 'start' as const };
}

// layoutCloud stacks each panel vertically in `wide` and horizontally in `tall`, the opposite of what
// edgePath assumes for those orientations, so edges and dots are routed with the flipped orientation.
function withEdgeOrientation(model: SceneModel): SceneModel {
  return { ...model, orientation: model.orientation === 'wide' ? 'tall' : 'wide' };
}

function count(value: number, perDot: number, max: number) {
  return value <= 0 ? 0 : Math.min(max, Math.ceil(value / perDot));
}

function FlowOverlay({
  model,
  state,
  lens,
  viewBox,
  orientation,
}: {
  model: SceneModel;
  state: CloudCompareState;
  lens: Lens;
  viewBox: string;
  orientation: Orientation;
}) {
  const C = useContent().cloud;
  const reduced = useReducedMotion() ?? false;
  const byId = new Map(model.nodes.map((n) => [n.id, n]));
  return (
    <svg viewBox={viewBox} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
      {SIDES.map((side) => {
        const pos = titlePosition(side, orientation);
        const flow = state[side];
        const from = byId.get(`${side}-clients`)!;
        const to = byId.get(`${side}-kitchen`)!;
        const d = edgePath(from, to, model.orientation);
        const dots = reduced ? 0 : count(flow.served, 12, 5);
        const drops = reduced ? 0 : count(flow.dropped, 10, 4);
        return (
          <g key={side}>
            <text
              x={pos.x}
              y={pos.y}
              textAnchor={pos.anchor}
              fontSize={15}
              fontWeight={700}
              className={lens === 'tech' ? 'fill-tech' : 'fill-nontech'}
            >
              {C.ui.sideTitle[lens][side]}
            </text>
            {Array.from({ length: dots }, (_, i) => (
              <circle key={`${side}-dot-${dots}-${i}-${d}`} r={4} className="fill-glow" style={{ filter: 'drop-shadow(0 0 4px var(--glow))' }}>
                <animateMotion dur={`${TRAVEL_SEC}s`} begin={`${(-(i * TRAVEL_SEC) / dots).toFixed(2)}s`} repeatCount="indefinite" path={d} />
              </circle>
            ))}
            {Array.from({ length: drops }, (_, i) => (
              <circle key={`${side}-drop-${drops}-${i}`} cx={to.x - 15 + i * 10} cy={to.y - 30} r={4} className="fill-danger">
                <animate attributeName="cy" values={`${to.y - 30};${to.y - 80}`} dur="1s" begin={`${(-i / drops).toFixed(2)}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="1s" begin={`${(-i / drops).toFixed(2)}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function CloudChapter({ initialLens, scheduler }: { initialLens: Lens; scheduler?: Scheduler }) {
  const C = useContent().cloud;
  const locale = useLocale();
  const [lens, setLens] = useState<Lens>(initialLens);
  const [finished, setFinished] = useState(false);
  const [movedInStep, setMovedInStep] = useState<CloudStep | null>(null);
  const [state, update] = useSimLoop(engine.createInitialState, engine.tick, { scheduler });
  const orientation: Orientation = useMediaQuery('(max-width: 639px)') ? 'tall' : 'wide';

  const caughtUpHigh =
    state.seenHigh && state.demand >= HIGH_DEMAND && state.adjustSince === null && state.cloudCapacity === state.demand;
  if (!finished && state.seenLow && caughtUpHigh) setFinished(true);
  const step: CloudStep = finished ? 'done' : state.seenLow ? 'busy' : 'quiet';

  const model = useMemo(() => withEdgeOrientation(layoutCloud(state, step, orientation)), [state, step, orientation]);
  const skins = useMemo(
    () => createCloudSkins(C.ui, { onprem: state.onprem, cloud: state.cloud }),
    [C.ui, state.onprem, state.cloud],
  );

  const movedHere = movedInStep === step;
  const needsLessDemand = movedHere && step === 'quiet' && state.demand > LOW_DEMAND;
  const needsMoreDemand = movedHere && step === 'busy' && state.demand < HIGH_DEMAND;
  const adjusting = state.adjustSince !== null;
  const maxCost = Math.max(state.cost.onprem, state.cost.cloud, 1);
  const viewBox = SCENE_VIEWBOX[orientation];

  const progress = chapterProgress('cloud', step, C.goals[lens]);

  const play = (
    <ChapterFrame
      slug="cloud"
      progress={progress}
      hook={C.hook[lens]}
      lens={lens}
      onLensChange={setLens}
      stepText={C.steps[lens][step]}
      hint={needsLessDemand ? C.hints[lens].quiet : needsMoreDemand ? C.hints[lens].busy : null}
      success={step === 'done' ? C.success[lens] : null}
      showSpeed
    >
      <div
        data-testid="cloud-scene"
        data-sim-time={Math.floor(state.time)}
        data-cost-onprem={Math.round(state.cost.onprem)}
        data-cost-cloud={Math.round(state.cost.cloud)}
        data-adjusting={adjusting}
        className="stage mx-auto w-full max-w-sm sm:max-w-none"
      >
        <Scene model={model} lens={lens} skins={skins} slotLabels={{}} viewBox={viewBox} />
        <FlowOverlay model={model} state={state} lens={lens} viewBox={viewBox} orientation={orientation} />
      </div>

      <label className="flex flex-col gap-2 text-sm text-muted">
        <span className="flex items-center justify-between">
          <span>{C.ui.demandLabel[lens]}</span>
          <span className="tabular-nums text-text">{state.demand}</span>
        </span>
        <input
          type="range"
          min={0}
          max={MAX_DEMAND}
          step={1}
          value={state.demand}
          onChange={(e) => {
            setMovedInStep(step);
            update((s) => engine.setDemand(s, Number(e.target.value)));
          }}
          className={lens === 'tech' ? 'accent-tech' : 'accent-nontech'}
        />
      </label>

      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted">{C.ui.costLabel[lens]}</p>
        <div className="grid grid-cols-2 gap-3">
          {SIDES.map((side) => (
            <div key={side} data-testid={`cost-${side}`} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-line bg-bg/60 px-3.5 py-3">
              <span className="flex flex-wrap items-baseline justify-between gap-x-2 text-xs text-muted">
                <span>{C.ui.sideTitle[lens][side]}</span>
                <AnimatedNumber value={state.cost[side]} locale={locale} className="font-display text-2xl lining-nums text-text" />
              </span>
              <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                <span
                  className="block h-full rounded-full bg-linear-to-r from-glow to-accent-2 motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-out"
                  style={{ width: `${(100 * state.cost[side]) / maxCost}%` }}
                />
              </span>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="min-h-5 text-xs text-warn">
          {adjusting ? C.ui.adjusting[lens] : ''}
        </p>
      </div>
    </ChapterFrame>
  );

  return (
    <ChapterShell
      slug="cloud"
      lens={lens}
      play={play}
      explanation={C.explanation[lens]}
      quiz={<ChapterAfter slug="cloud" lens={lens} quiz={C.quiz} sources={C.sources} />}
      quizCount={C.quiz.length}
      progress={progress}
      showAfterPlay={step === 'done'}
    />
  );
}
