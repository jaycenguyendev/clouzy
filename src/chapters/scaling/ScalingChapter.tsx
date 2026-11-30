'use client';

import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ChapterShell } from '@/components/ChapterShell';
import { LensToggle } from '@/components/LensToggle';
import { Quiz } from '@/components/Quiz';
import { SpeedBadge } from '@/components/SpeedBadge';
import { scalingContent as C } from '@/content/vi/scaling';
import { useProgress } from '@/lib/ProgressProvider';
import type { Scheduler } from '@/lib/scheduler';
import type { Lens } from '@/lib/types';
import { Scene } from '@/scene/Scene';
import { MAX_TRAFFIC_RPS } from '@/sim/scaling/constants';
import { layoutScaling, type ScalingStep } from '@/sim/scaling/layout';
import { Palette, type PaletteItem, type SlotKind } from './Palette';
import { useScalingSim } from './useScalingSim';

// Crops the 800×500 model to where the scaling layout actually draws, so nodes read larger on phones.
const SCENE_VIEWBOX = '24 60 736 390';

const SLOT_KIND: Record<string, SlotKind> = { 'slot-lb': 'loadBalancer', 'slot-instance': 'instance' };

export function ScalingChapter({ initialLens, scheduler }: { initialLens: Lens; scheduler?: Scheduler }) {
  const [lens, setLens] = useState<Lens>(initialLens);
  const [step, setStep] = useState<ScalingStep>('single');
  const [selected, setSelected] = useState<SlotKind | null>(null);
  const sim = useScalingSim({ scheduler });
  const { state } = sim;
  const { progress, complete } = useProgress();
  const reduced = useReducedMotion();

  if (step === 'single' && state.flow.droppedRps > 0) setStep('placeLb');
  if (step === 'autoscale' && state.autoScaling && state.scaledOutOnce) setStep('done');

  const model = useMemo(() => layoutScaling(state, step), [state, step]);

  const place = (kind: SlotKind, slotId: string) => {
    setSelected(null);
    if (SLOT_KIND[slotId] !== kind) return;
    if (kind === 'loadBalancer' && step === 'placeLb') {
      sim.placeLoadBalancer();
      setStep('addInstance');
    } else if (kind === 'instance' && step === 'addInstance') {
      sim.addInstance();
      setStep('autoscale');
    }
  };

  const paletteItems: PaletteItem[] =
    step === 'placeLb'
      ? [{ kind: 'loadBalancer', label: C.ui.paletteLb[lens] }]
      : step === 'addInstance'
        ? [{ kind: 'instance', label: C.ui.paletteInstance[lens] }]
        : [];

  const showAutoScaling = step === 'autoscale' || step === 'done';
  const pending = state.instances.filter((i) => i.status === 'pending').length;
  const chapterDone = progress.completed.includes('scaling');

  const play = (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LensToggle lens={lens} onChange={setLens} label={C.ui.toggleLabel[lens]} />
        <SpeedBadge />
      </div>

      <div aria-live="polite" className="min-h-12">
        <motion.p
          key={`${step}-${lens}`}
          initial={{ opacity: 0, y: reduced ? 0 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="text-base text-text/90"
        >
          {C.steps[lens][step]}
        </motion.p>
      </div>

      <div
        data-testid="scaling-scene"
        data-sim-time={Math.floor(state.time)}
        data-pending={pending}
        className="overflow-x-auto overflow-y-hidden rounded-3xl border border-white/5 bg-surface [scrollbar-color:var(--surface-2)_transparent]"
      >
        <Scene
          model={model}
          lens={lens}
          flow={state.flow}
          selectedSlotKind={selected}
          onSlotActivate={(slotId) => selected && place(selected, slotId)}
          onBackgroundActivate={() => setSelected(null)}
          viewBox={SCENE_VIEWBOX}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <label className="flex flex-col gap-2 text-sm text-muted">
          <span className="flex items-center justify-between">
            <span>{C.ui.trafficLabel[lens]}</span>
            <span className="tabular-nums">
              <span className="text-ok">✓ {Math.round(state.flow.servedRps)}/s</span>
              <span className="ml-3 text-danger">✗ {Math.round(state.flow.droppedRps)}/s</span>
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={MAX_TRAFFIC_RPS}
            step={1}
            value={state.trafficRps}
            onChange={(e) => sim.setTraffic(Number(e.target.value))}
            className={lens === 'tech' ? 'accent-tech' : 'accent-nontech'}
          />
        </label>

        {showAutoScaling && (
          <button
            type="button"
            role="switch"
            aria-checked={state.autoScaling}
            aria-label={C.ui.autoScalingLabel[lens]}
            onClick={() => sim.setAutoScaling(!state.autoScaling)}
            className={`rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${
              state.autoScaling ? 'border-glow bg-glow/10 text-glow' : 'border-white/15 bg-surface text-text'
            }`}
          >
            {state.autoScaling ? '● ' : '○ '}
            {C.ui.autoScalingLabel[lens]}
          </button>
        )}
      </div>

      {paletteItems.length > 0 && (
        <Palette items={paletteItems} lens={lens} selected={selected} onSelect={setSelected} onDrop={place} />
      )}

      {step === 'done' && (
        <motion.p
          initial={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-ok/40 bg-ok/10 px-4 py-3 font-semibold text-ok"
        >
          {C.ui.success[lens]}
        </motion.p>
      )}
    </section>
  );

  const quiz = (
    <div className="flex flex-col gap-6">
      <Quiz questions={C.quiz} lens={lens} onAllCorrect={() => complete('scaling')} />
      {chapterDone && (
        <Link
          href="/journey/"
          className="self-start rounded-2xl bg-glow px-5 py-3 font-semibold text-bg transition-transform hover:-translate-y-0.5"
        >
          {C.ui.next}
        </Link>
      )}
      {lens === 'tech' && (
        <ul className="flex flex-col gap-1 text-xs text-muted">
          {C.sources.map((url) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer" className="break-all underline decoration-dotted hover:text-text">
                {url.replace('https://', '')}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <ChapterShell hook={C.hook[lens]} play={play} explanation={C.explanation[lens]} quiz={quiz} showAfterPlay={step === 'done'} />
  );
}
