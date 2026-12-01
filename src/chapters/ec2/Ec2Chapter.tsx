'use client';

import { useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ChapterAfter } from '@/components/ChapterAfter';
import { ChapterFrame } from '@/components/ChapterFrame';
import { ChapterShell } from '@/components/ChapterShell';
import { chapterProgress } from '@/lib/chapterProgress';
import type { Ec2Content, Ec2Step } from '@/content/types';
import { useContent } from '@/lib/LocaleProvider';
import type { Scheduler } from '@/lib/scheduler';
import type { Lens } from '@/lib/types';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useSimLoop } from '@/lib/useSimLoop';
import { edgePath } from '@/scene/geometry';
import { Scene } from '@/scene/Scene';
import type { Orientation, SceneModel } from '@/scene/types';
import { GOAL_RPS, INSTANCE_SPECS, MAX_TRAFFIC_RPS, type InstanceType } from '@/sim/ec2/constants';
import * as engine from '@/sim/ec2/engine';
import { EC2_FRAMES, layoutEc2 } from '@/sim/ec2/layout';
import type { Ec2State } from '@/sim/ec2/types';
import { INSTANCE_ART, createEc2Skins } from './skins';

const SCENE_VIEWBOX: Record<Orientation, string> = { wide: '40 150 720 210', tall: '0 30 400 430' };
const SIZES = Object.keys(INSTANCE_SPECS) as InstanceType[];
const MAX_CAPACITY = Math.max(...SIZES.map((t) => INSTANCE_SPECS[t].capacityRps));
const MAX_PRICE = Math.max(...SIZES.map((t) => INSTANCE_SPECS[t].relativePrice));
const TRAVEL_SEC = 1.4;

function count(value: number, perDot: number, max: number) {
  return value <= 0 ? 0 : Math.min(max, Math.ceil(value / perDot));
}

function remainingSec(s: Ec2State): number | null {
  const until = s.status === 'pending' ? s.readyAt : s.status === 'stopping' ? s.stoppedAt : null;
  return until === null ? null : Math.max(0, Math.ceil(until - s.time));
}

function hintFor(C: Ec2Content, s: Ec2State, step: Ec2Step, lens: Lens): string | null {
  if (step === 'done') return null;
  if (s.notice === 'stopFirst') return C.hints[lens].resize ?? null;
  if (s.status === 'none') return null;
  if (s.trafficRps > MAX_CAPACITY) return C.ui.tooMuchTraffic[lens](MAX_CAPACITY);
  if (s.status === 'running' && s.trafficRps < GOAL_RPS) return C.hints[lens].traffic ?? null;
  const capacity = INSTANCE_SPECS[s.type].capacityRps;
  if (s.trafficRps < GOAL_RPS || capacity >= s.trafficRps) return null;
  if (s.status === 'stopped' || s.status === 'stopping') return C.ui.pickBigger[lens];
  return C.ui.needBigger[lens](Math.round(s.trafficRps), capacity);
}

function FlowOverlay({
  model,
  state,
  lens,
  viewBox,
  orientation,
}: {
  model: SceneModel;
  state: Ec2State;
  lens: Lens;
  viewBox: string;
  orientation: Orientation;
}) {
  const C = useContent().ec2;
  const reduced = useReducedMotion() ?? false;
  const clients = model.nodes.find((n) => n.id === 'clients')!;
  const instance = model.nodes.find((n) => n.id === 'i-1');
  const slot = EC2_FRAMES[orientation].instance;
  const accent = lens === 'tech' ? 'stroke-tech' : 'stroke-nontech';
  if (!instance) {
    return (
      <svg viewBox={viewBox} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
        <rect x={slot.x - 46} y={slot.y - 36} width={92} height={72} rx={12} fill="none" className={accent} strokeWidth={2} strokeDasharray="8 7" opacity={0.6} />
        <text x={slot.x} y={slot.y + 58} textAnchor="middle" fontSize={13} className="fill-muted">
          {C.ui.emptySlot[lens]}
        </text>
      </svg>
    );
  }
  const d = edgePath(clients, instance, model.orientation);
  const dots = reduced ? 0 : count(state.flow.served, 6, 5);
  const drops = reduced || state.status !== 'running' ? 0 : count(state.flow.dropped, 6, 4);
  const art = INSTANCE_ART[state.type];
  const dropX = instance.x + art.w / 2 + 14;
  return (
    <svg viewBox={viewBox} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
      {Array.from({ length: dots }, (_, i) => (
        <circle key={`dot-${dots}-${i}-${d}`} r={4} className="fill-glow" style={{ filter: 'drop-shadow(0 0 4px var(--glow))' }}>
          <animateMotion dur={`${TRAVEL_SEC}s`} begin={`${(-(i * TRAVEL_SEC) / dots).toFixed(2)}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}
      {Array.from({ length: drops }, (_, i) => (
        <circle key={`drop-${drops}-${i}`} cx={dropX + (i % 2) * 10} cy={instance.y - 10 + i * 8} r={4} className="fill-danger">
          <animate attributeName="cy" values={`${instance.y - 10 + i * 8};${instance.y + 40 + i * 8}`} dur="1s" begin={`${(-i / drops).toFixed(2)}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0" dur="1s" begin={`${(-i / drops).toFixed(2)}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

export function Ec2Chapter({ initialLens, scheduler }: { initialLens: Lens; scheduler?: Scheduler }) {
  const C = useContent().ec2;
  const [lens, setLens] = useState<Lens>(initialLens);
  const [finished, setFinished] = useState(false);
  const [resizeReached, setResizeReached] = useState(false);
  const [overloadSeen, setOverloadSeen] = useState(false);
  const [state, update] = useSimLoop(engine.createInitialState, engine.tick, { scheduler });
  const orientation: Orientation = useMediaQuery('(max-width: 639px)') ? 'tall' : 'wide';

  const overloadedAtGoal = state.status === 'running' && state.trafficRps >= GOAL_RPS && state.flow.dropped > 0;
  // Pressing Stop before ever overloading must still count as entering resize, or stopping/stopped
  // and the pending after Start would fall back to the launch copy.
  const enteredResize = overloadedAtGoal || state.status === 'stopping' || state.status === 'stopped';
  if (!resizeReached && enteredResize) setResizeReached(true);
  if (!overloadSeen && overloadedAtGoal) setOverloadSeen(true);
  if (!finished && engine.goalMet(state)) setFinished(true);

  const step: Ec2Step = finished
    ? 'done'
    : state.status === 'none'
      ? 'choose'
      : resizeReached || enteredResize
        ? 'resize'
        : state.status === 'pending'
          ? 'launch'
          : 'traffic';

  const model = useMemo(() => layoutEc2(state, step, orientation), [state, step, orientation]);
  const skins = useMemo(
    () => createEc2Skins(C.ui, { status: state.status, flow: state.flow }),
    [C.ui, state.status, state.flow],
  );

  const success =
    step === 'done' ? (state.type === 'm5.2xlarge' ? `${C.success[lens]} ${C.ui.oversized[lens]}` : C.success[lens]) : null;
  const remaining = remainingSec(state);
  const viewBox = SCENE_VIEWBOX[orientation];
  const accentBg = lens === 'tech' ? 'bg-tech' : 'bg-nontech';
  const accentBorder = lens === 'tech' ? 'border-tech' : 'border-nontech';
  const actions = C.ui.actions[lens];

  const actionButton = (label: string, enabled: boolean, run: (s: Ec2State) => Ec2State) => (
    <button
      type="button"
      disabled={!enabled}
      onClick={() => update(run)}
      className={`rounded-full px-5 py-2 font-semibold motion-safe:transition-opacity disabled:cursor-not-allowed disabled:opacity-35 ${accentBg} text-bg`}
    >
      {label}
    </button>
  );

  const progress = chapterProgress('ec2', step, C.goals[lens]);

  const play = (
    <ChapterFrame
      slug="ec2"
      progress={progress}
      hook={C.hook[lens]}
      lens={lens}
      onLensChange={setLens}
      stepText={step === 'resize' && !overloadSeen && !overloadedAtGoal ? C.ui.resizeNeutral[lens] : C.steps[lens][step]}
      hint={hintFor(C, state, step, lens)}
      success={success}
      showSpeed
    >
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 text-sm text-muted">{C.ui.sizePickerLabel[lens]}</legend>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((t) => {
            const spec = INSTANCE_SPECS[t];
            const selected = state.type === t;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={selected}
                onClick={() => update((s) => engine.selectType(s, t))}
                className={`flex min-w-0 flex-col items-start gap-0.5 rounded-2xl border bg-surface px-2 py-2 text-left text-xs motion-safe:transition-[border-color,box-shadow] sm:px-3 ${
                  selected ? `${accentBorder} shadow-[0_0_0_1px_currentColor] ${lens === 'tech' ? 'text-tech' : 'text-nontech'}` : 'border-line text-text'
                }`}
              >
                <span className={`break-words text-sm font-semibold ${lens === 'tech' ? 'font-mono' : ''}`}>{C.ui.sizeName[lens][t]}</span>
                <span className="text-muted">{C.ui.vcpu[lens](spec.vcpu)}</span>
                <span className="text-muted">{C.ui.memory[lens](spec.memoryGiB)}</span>
                <span className="text-warn">{C.ui.relativePrice[lens](spec.relativePrice)}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-2">
        {actionButton(actions.launch, state.status === 'none', engine.launch)}
        {actionButton(actions.stop, state.status === 'running', engine.stop)}
        {actionButton(actions.start, state.status === 'stopped', engine.start)}
        <span className="flex basis-full items-center gap-2 text-sm text-muted sm:ml-auto sm:basis-auto">
          <span className="whitespace-nowrap">{C.ui.statusLabel[lens]}</span>
          <span
            data-testid="ec2-status"
            aria-live="polite"
            className={`rounded-full px-3 py-1 font-semibold ${
              state.status === 'running' ? 'bg-ok/15 text-ok' : state.status === 'none' ? 'bg-surface-2 text-muted' : 'bg-warn/15 text-warn'
            } ${lens === 'tech' ? 'font-mono' : ''}`}
          >
            {C.ui.status[lens][state.status]}
            {remaining !== null && ` · ${C.ui.remaining[lens](remaining)}`}
          </span>
        </span>
      </div>

      <div
        data-testid="ec2-scene"
        data-sim-time={Math.floor(state.time)}
        data-status={state.status}
        data-remaining={remaining ?? ''}
        data-cost={Math.round(state.cost)}
        className="stage mx-auto w-full max-w-sm sm:max-w-none"
      >
        <Scene model={model} lens={lens} skins={skins} slotLabels={{}} viewBox={viewBox} />
        <FlowOverlay model={model} state={state} lens={lens} viewBox={viewBox} orientation={orientation} />
      </div>

      <label className="flex flex-col gap-2 text-sm text-muted">
        <span className="flex items-center justify-between">
          <span>{C.ui.trafficLabel[lens]}</span>
          <span className="tabular-nums text-text">{state.trafficRps}</span>
        </span>
        <input
          type="range"
          min={0}
          max={MAX_TRAFFIC_RPS}
          step={1}
          value={state.trafficRps}
          onChange={(e) => update((s) => engine.setTraffic(s, Number(e.target.value)))}
          className={lens === 'tech' ? 'accent-tech' : 'accent-nontech'}
        />
      </label>

      <div data-testid="ec2-cost" className="flex min-w-0 flex-col gap-2 rounded-2xl border border-line bg-bg/60 px-3.5 py-3">
        <span className="flex items-baseline justify-between gap-2 text-xs text-muted">
          <span>{C.ui.costLabel[lens]}</span>
          <span className="font-display text-2xl lining-nums tabular-nums text-text">{Math.round(state.cost)}</span>
        </span>
        <span className="block h-1.5 overflow-hidden rounded-full bg-line">
          <span
            className="block h-full rounded-full bg-linear-to-r from-glow to-accent-2 motion-safe:transition-[width]"
            style={{ width: `${state.status === 'running' ? (100 * INSTANCE_SPECS[state.type].relativePrice) / MAX_PRICE : 0}%` }}
          />
        </span>
        <a
          href={C.ui.pricingUrl}
          target="_blank"
          rel="noreferrer"
          className="self-start text-xs text-muted underline decoration-dotted hover:text-text"
        >
          {C.ui.pricingLink[lens]}
        </a>
      </div>
    </ChapterFrame>
  );

  return (
    <ChapterShell
      slug="ec2"
      lens={lens}
      play={play}
      explanation={C.explanation[lens]}
      quiz={<ChapterAfter slug="ec2" lens={lens} quiz={C.quiz} sources={C.sources} />}
      quizCount={C.quiz.length}
      progress={progress}
      showAfterPlay={step === 'done'}
    />
  );
}
