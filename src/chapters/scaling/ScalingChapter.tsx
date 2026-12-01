'use client';

import { useMemo, useState } from 'react';
import { ChapterAfter } from '@/components/ChapterAfter';
import { ChapterFrame } from '@/components/ChapterFrame';
import { ChapterShell } from '@/components/ChapterShell';
import { chapterProgress } from '@/lib/chapterProgress';
import { Palette, type PaletteItem } from '@/components/Palette';
import { useContent } from '@/lib/LocaleProvider';
import type { Scheduler } from '@/lib/scheduler';
import type { Lens } from '@/lib/types';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { Scene } from '@/scene/Scene';
import { createSceneSkins } from '@/scene/skins';
import { MAX_TRAFFIC_RPS } from '@/sim/scaling/constants';
import { desiredCapacity, inServiceCount } from '@/sim/scaling/engine';
import { layoutScaling, type ScalingStep } from '@/sim/scaling/layout';
import { useScalingSim } from './useScalingSim';

// Crops each frame to where the scaling layout actually draws, so nodes read as large as possible.
const SCENE_VIEWBOX = { wide: '24 60 736 390', tall: '16 14 368 506' } as const;

const SLOT_KIND: Record<string, string> = { 'slot-lb': 'loadBalancer', 'slot-instance': 'instance' };

export function ScalingChapter({ initialLens, scheduler }: { initialLens: Lens; scheduler?: Scheduler }) {
  const content = useContent();
  const C = content.scaling;
  const skins = useMemo(() => createSceneSkins(content.scene), [content.scene]);
  const [lens, setLens] = useState<Lens>(initialLens);
  const [step, setStep] = useState<ScalingStep>('single');
  const [selected, setSelected] = useState<string | null>(null);
  const sim = useScalingSim({ scheduler });
  const { state } = sim;
  const orientation = useMediaQuery('(max-width: 639px)') ? 'tall' : 'wide';

  if (step === 'single' && state.flow.droppedRps > 0) setStep('placeLb');
  if (step === 'autoscale' && state.autoScaling && state.scaledOutOnce) setStep('done');

  const model = useMemo(() => layoutScaling(state, step, orientation), [state, step, orientation]);

  const place = (kind: string, slotId: string) => {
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
  const needsMoreTraffic =
    step === 'autoscale' && state.autoScaling && pending === 0 && desiredCapacity(state) <= inServiceCount(state);

  const progress = chapterProgress('scaling', step, C.goals[lens]);

  const play = (
    <ChapterFrame
      slug="scaling"
      progress={progress}
      hook={C.hook[lens]}
      lens={lens}
      onLensChange={setLens}
      stepText={C.steps[lens][step]}
      hint={needsMoreTraffic ? C.hints[lens].autoscale : null}
      success={step === 'done' ? C.success[lens] : null}
      showSpeed
    >
      <div
        data-testid="scaling-scene"
        data-sim-time={Math.floor(state.time)}
        data-pending={pending}
        className="stage mx-auto w-full max-w-sm sm:max-w-none"
      >
        <Scene
          model={model}
          lens={lens}
          skins={skins}
          slotLabels={C.ui.slotLabels[lens]}
          flow={state.flow}
          selectedSlotKind={selected}
          onSlotActivate={(slotId) => selected && place(selected, slotId)}
          onBackgroundActivate={() => setSelected(null)}
          viewBox={SCENE_VIEWBOX[orientation]}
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
            className={`rounded-full border px-5 py-3 text-sm font-semibold motion-safe:transition-colors ${
              state.autoScaling ? 'border-glow bg-glow/10 text-glow' : 'border-line bg-surface text-text'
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
    </ChapterFrame>
  );

  return (
    <ChapterShell
      slug="scaling"
      lens={lens}
      play={play}
      explanation={C.explanation[lens]}
      quiz={<ChapterAfter slug="scaling" lens={lens} quiz={C.quiz} sources={C.sources} />}
      quizCount={C.quiz.length}
      progress={progress}
      showAfterPlay={step === 'done'}
    />
  );
}
