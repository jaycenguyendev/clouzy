'use client';

import { useMemo, useState } from 'react';
import { ChapterAfter } from '@/components/ChapterAfter';
import { ChapterFrame } from '@/components/ChapterFrame';
import { ChapterShell } from '@/components/ChapterShell';
import { chapterProgress } from '@/lib/chapterProgress';
import { Palette } from '@/components/Palette';
import type { AzAction, AzContent } from '@/content/types';
import { useContent } from '@/lib/LocaleProvider';
import type { Lens } from '@/lib/types';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { Scene } from '@/scene/Scene';
import type { Orientation } from '@/scene/types';
import { TRAFFIC_RPS } from '@/sim/az/constants';
import { layoutAz } from '@/sim/az/layout';
import type { ZoneId } from '@/sim/az/types';
import { applyUiAction, availableActions, azStep, initialUi, type AzUi, type AzUiAction } from './guide';
import { RegionMap } from './RegionMap';
import { createAzSkins } from './skins';

const ZONES: readonly ZoneId[] = ['a', 'b', 'c'];
const BUTTON_ACTIONS: AzAction[] = ['fail', 'restore'];
const SPREAD_TARGET = 'zone-b';

type AzEvent =
  | { kind: 'failed'; zone: ZoneId; served: number }
  | { kind: 'restored'; zone: ZoneId }
  | { kind: 'moved'; id: string; zone: ZoneId }
  | { kind: 'sameZone'; id: string; zone: ZoneId };

type Attempt = 'emptySlot' | 'sameZone' | null;

function describe(e: AzContent['ui']['event'], event: AzEvent, lens: Lens): string {
  switch (event.kind) {
    case 'failed':
      return e.failed[lens](event.zone, event.served, TRAFFIC_RPS);
    case 'restored':
      return e.restored[lens](event.zone);
    case 'moved':
      return e.moved[lens](event.id, event.zone);
    case 'sameZone':
      return e.sameZone[lens](event.id, event.zone);
  }
}

const zoneOfSlot = (slotId: string): ZoneId | null => {
  const z = slotId.replace('slot-zone-', '');
  return (ZONES as readonly string[]).includes(z) ? (z as ZoneId) : null;
};

export function AzChapter({ initialLens }: { initialLens: Lens }) {
  const C = useContent().az;
  const [lens, setLens] = useState<Lens>(initialLens);
  const [ui, setUi] = useState<AzUi>(initialUi);
  const [event, setEvent] = useState<AzEvent | null>(null);
  const [attempt, setAttempt] = useState<Attempt>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const orientation: Orientation = useMediaQuery('(max-width: 639px)') ? 'tall' : 'wide';

  const step = azStep(ui);
  const sim = ui.sim;
  const model = useMemo(() => {
    const full = layoutAz(sim, step, orientation);
    return step === 'spread' ? full : { ...full, nodes: full.nodes.filter((n) => n.kind !== 'slot') };
  }, [sim, step, orientation]);
  const skins = useMemo(() => createAzSkins(C.ui, orientation), [C.ui, orientation]);

  const offered = availableActions(ui);
  const isOffered = (action: AzUiAction) => offered.some((a) => JSON.stringify(a) === JSON.stringify(action));

  const run = (action: AzUiAction) => {
    const after = applyUiAction(ui, action);
    setUi(after);
    setAttempt(null);
    if (action.kind === 'fail') setEvent({ kind: 'failed', zone: 'a', served: after.sim.flow.served });
    if (action.kind === 'restore') setEvent({ kind: 'restored', zone: 'a' });
  };

  const place = (id: string, slotId: string) => {
    setSelected(null);
    const zone = zoneOfSlot(slotId);
    if (!zone || step !== 'spread') return;
    const action: AzUiAction = { kind: 'move', id, zone };
    if (!isOffered(action)) return;
    const current = sim.instances.find((i) => i.id === id)?.zone;
    setUi(applyUiAction(ui, action));
    if (current === zone) {
      setEvent({ kind: 'sameZone', id, zone });
      setAttempt('sameZone');
    } else {
      setEvent({ kind: 'moved', id, zone });
      setAttempt(null);
    }
  };

  const onSlotActivate = (slotId: string) => {
    if (selected) place(selected, slotId);
    else setAttempt('emptySlot');
  };

  const spreadZone = sim.instances.find((i) => i.zone !== 'a')?.zone;
  const stepText =
    (step === 'failAgain' || step === 'region') && spreadZone ? C.ui.zoneSteps[lens][step](spreadZone) : C.steps[lens][step];

  const hints = C.ui.hints[lens];
  const hint =
    step === 'concentrated' && sim.seen.outage && !sim.zonesUp.a
      ? hints.restore
      : step === 'spread' && attempt === 'emptySlot'
        ? hints.pickFirst
        : step === 'spread' && attempt === 'sameZone'
          ? hints.oneZone
          : null;

  const goals = C.ui.goals[lens];
  const reached = [sim.seen.outage, sim.seen.survived];
  const accentBg = lens === 'tech' ? 'bg-tech' : 'bg-nontech';
  const mono = lens === 'tech' ? 'font-mono' : '';
  const showButtons = step === 'concentrated' || step === 'failAgain';
  const showMap = step === 'region' || step === 'done';
  const slotLabels = Object.fromEntries(ZONES.map((z) => [`zone-${z}`, C.ui.slotLabel[lens][z]]));

  const progress = chapterProgress('az', step, C.goals[lens]);

  const play = (
    <ChapterFrame
      slug="az"
      progress={progress}
      hook={C.hook[lens]}
      lens={lens}
      onLensChange={setLens}
      stepText={stepText}
      hint={hint}
      success={step === 'done' ? C.success[lens] : null}
    >
      {showButtons && (
        <div className="flex flex-wrap gap-2">
          {BUTTON_ACTIONS.map((kind) => (
            <button
              key={kind}
              type="button"
              disabled={!isOffered({ kind })}
              onClick={() => run({ kind })}
              className={`rounded-full px-5 py-2 text-sm font-semibold text-bg motion-safe:transition-opacity disabled:cursor-not-allowed disabled:opacity-35 ${
                kind === 'fail' ? 'bg-danger' : accentBg
              }`}
            >
              {C.ui.actions[lens][kind]}
            </button>
          ))}
        </div>
      )}

      {step === 'spread' && (
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm text-muted">{C.ui.trayLabel[lens]}</span>
          <Palette
            items={sim.instances.map((i) => ({ kind: i.id, label: C.ui.instanceName[lens](i.id) }))}
            lens={lens}
            selected={selected}
            onSelect={setSelected}
            onDrop={place}
          />
        </div>
      )}

      <div
        data-testid="az-scene"
        data-step={step}
        data-zones-up={ZONES.filter((z) => sim.zonesUp[z]).join(',')}
        data-instances={sim.instances.map((i) => `${i.id}:${i.zone}`).join(',')}
        data-served={sim.flow.served}
        className="stage mx-auto w-full max-w-sm sm:max-w-2xl"
      >
        <Scene
          model={model}
          lens={lens}
          skins={skins}
          slotLabels={slotLabels}
          selectedSlotKind={selected ? SPREAD_TARGET : null}
          onSlotActivate={onSlotActivate}
          onBackgroundActivate={() => setSelected(null)}
        />
      </div>

      <p className={`text-sm tabular-nums ${sim.flow.dropped > 0 ? 'text-danger' : 'text-ok'} ${mono}`}>
        {C.ui.flow[lens](sim.flow.served, TRAFFIC_RPS)}
      </p>

      <p aria-live="polite" className={`min-h-10 rounded-2xl bg-surface px-4 py-2 text-sm text-text ${mono}`}>
        {event ? describe(C.ui.event, event, lens) : ''}
      </p>

      <ul className="flex flex-col gap-1 text-sm">
        {goals.map((goal, i) => (
          <li key={goal} data-reached={reached[i]} className={reached[i] ? 'text-ok' : 'text-muted'}>
            <span aria-hidden className="mr-2">
              {reached[i] ? '✓' : '○'}
            </span>
            {goal}
          </li>
        ))}
      </ul>

      {showMap && <RegionMap lens={lens} />}

      {step === 'region' && (
        <button
          type="button"
          onClick={() => run({ kind: 'acknowledge' })}
          className={`self-start rounded-full px-5 py-2 text-sm font-semibold text-bg ${accentBg}`}
        >
          {C.ui.acknowledge[lens]}
        </button>
      )}
    </ChapterFrame>
  );

  return (
    <ChapterShell
      slug="az"
      lens={lens}
      play={play}
      explanation={C.explanation[lens]}
      quiz={<ChapterAfter slug="az" lens={lens} quiz={C.quiz} sources={C.sources} />}
      quizCount={C.quiz.length}
      progress={progress}
      showAfterPlay={step === 'done'}
    />
  );
}
