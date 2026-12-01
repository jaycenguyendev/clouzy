'use client';

import { useMemo, useState } from 'react';
import { ChapterAfter } from '@/components/ChapterAfter';
import { ChapterFrame } from '@/components/ChapterFrame';
import { ChapterShell } from '@/components/ChapterShell';
import { chapterProgress } from '@/lib/chapterProgress';
import { Palette } from '@/components/Palette';
import type { RdsAction, RdsContent, RdsStep } from '@/content/types';
import { useContent } from '@/lib/LocaleProvider';
import type { Lens } from '@/lib/types';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { Scene } from '@/scene/Scene';
import type { Orientation } from '@/scene/types';
import * as engine from '@/sim/rds/engine';
import { layoutRds } from '@/sim/rds/layout';
import type { RdsState } from '@/sim/rds/types';
import { applyAction, nextAction, rdsStep } from './guide';
import { createRdsSkins } from './skins';

const DATABASE_SLOT = 'slot-database';
const ACTIONS: RdsAction[] = ['order', 'lookup', 'replace'];

type RdsEvent =
  | { kind: 'placed'; server: string; orderId: string; shared: boolean }
  | { kind: 'lookup'; server: string; orderId: string; found: boolean }
  | { kind: 'replaced'; oldId: string; newId: string; lost: number }
  | { kind: 'moved'; count: number };

function describe(ui: RdsContent['ui'], event: RdsEvent, lens: Lens): string {
  const order = (id: string) => ui.orderName[lens](id);
  switch (event.kind) {
    case 'placed':
      return ui.event.placed[lens](event.server, order(event.orderId), event.shared);
    case 'lookup':
      return event.found
        ? ui.event.found[lens](event.server, order(event.orderId))
        : ui.event.missing[lens](event.server, order(event.orderId));
    case 'replaced':
      return ui.event.replaced[lens](event.oldId, event.newId, event.lost);
    case 'moved':
      return ui.event.moved[lens](event.count);
  }
}

function eventFor(before: RdsState, after: RdsState, action: RdsAction): RdsEvent | null {
  if (action === 'order') {
    return { kind: 'placed', server: before.servers[0].id, orderId: engine.orderId(before.nextOrder), shared: before.mode === 'database' };
  }
  if (action === 'lookup') {
    const lookup = after.lastLookup;
    return lookup && after !== before ? { kind: 'lookup', server: lookup.serverId, orderId: lookup.orderId, found: lookup.found } : null;
  }
  const lost = before.mode === 'local' ? before.servers[0].localOrders.length : 0;
  return { kind: 'replaced', oldId: before.servers[0].id, newId: after.servers[0].id, lost };
}

export function RdsChapter({ initialLens }: { initialLens: Lens }) {
  const C = useContent().rds;
  const [lens, setLens] = useState<Lens>(initialLens);
  const [state, setState] = useState<RdsState>(engine.createInitialState);
  const [event, setEvent] = useState<RdsEvent | null>(null);
  const [pressedIn, setPressedIn] = useState<RdsStep | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [slotTappedEmpty, setSlotTappedEmpty] = useState(false);
  const orientation: Orientation = useMediaQuery('(max-width: 639px)') ? 'tall' : 'wide';

  const step = rdsStep(state);
  const model = useMemo(() => layoutRds(state, step, orientation), [state, step, orientation]);
  const lookupShown = event?.kind === 'lookup' ? state.lastLookup : null;
  const skins = useMemo(
    () => createRdsSkins(C.ui, { orientation, mode: state.mode, lastLookup: lookupShown }),
    [C.ui, orientation, state.mode, lookupShown],
  );

  const act = (action: RdsAction) => {
    const after = applyAction(state, action);
    setState(after);
    setEvent(eventFor(state, after, action));
    setPressedIn(step);
  };

  const place = (kind: string, slotId: string) => {
    setSelected(null);
    if (kind !== 'database' || slotId !== DATABASE_SLOT || step !== 'placeDb') return;
    setEvent({ kind: 'moved', count: state.servers.reduce((n, s) => n + s.localOrders.length, 0) });
    setState(engine.moveToDatabase);
  };

  const onSlotActivate = (slotId: string) => {
    if (selected) place(selected, slotId);
    else setSlotTappedEmpty(true);
  };

  const pending = nextAction(state);
  const hint =
    step === 'placeDb'
      ? slotTappedEmpty
        ? (C.hints[lens].placeDb ?? null)
        : null
      : (step === 'local' || step === 'shared') && pressedIn === step && pending
        ? C.ui.next[lens][step][pending]
        : null;

  const phase = state.mode === 'local' ? 'local' : 'shared';
  const goals = C.ui.goals[lens][phase];
  const reached =
    phase === 'local'
      ? [state.seen.missOnOtherServer, state.seen.lostOnReplace]
      : [state.seen.foundOnOtherServer, state.seen.keptOnReplace];
  const accentBg = lens === 'tech' ? 'bg-tech' : 'bg-nontech';
  const mono = lens === 'tech' ? 'font-mono' : '';

  const progress = chapterProgress('rds', step, C.goals[lens]);

  const play = (
    <ChapterFrame
      slug="rds"
      progress={progress}
      hook={C.hook[lens]}
      lens={lens}
      onLensChange={setLens}
      stepText={C.steps[lens][step]}
      hint={hint}
      success={step === 'done' ? C.success[lens] : null}
    >
      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((action) => (
          <button
            key={action}
            type="button"
            disabled={step === 'placeDb'}
            onClick={() => act(action)}
            className={`rounded-full px-5 py-2 text-sm font-semibold text-bg motion-safe:transition-opacity disabled:cursor-not-allowed disabled:opacity-35 ${accentBg}`}
          >
            {C.ui.actions[lens][action]}
          </button>
        ))}
      </div>

      {step === 'placeDb' && (
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm text-muted">{C.ui.trayLabel[lens]}</span>
          <Palette
            items={[{ kind: 'database', label: C.ui.paletteLabel[lens] }]}
            lens={lens}
            selected={selected}
            onSelect={setSelected}
            onDrop={place}
          />
        </div>
      )}

      <div
        data-testid="rds-scene"
        data-mode={state.mode}
        data-local-orders={state.servers.map((s) => s.localOrders.length).join(',')}
        data-database={state.database.length}
        className="stage mx-auto w-full max-w-sm sm:max-w-2xl"
      >
        <Scene
          model={model}
          lens={lens}
          skins={skins}
          slotLabels={{ database: C.ui.slotLabel[lens] }}
          selectedSlotKind={selected}
          onSlotActivate={onSlotActivate}
          onBackgroundActivate={() => setSelected(null)}
        />
      </div>

      <p aria-live="polite" className={`min-h-10 rounded-2xl bg-surface px-4 py-2 text-sm text-text ${mono}`}>
        {event ? describe(C.ui, event, lens) : ''}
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
    </ChapterFrame>
  );

  return (
    <ChapterShell
      slug="rds"
      lens={lens}
      play={play}
      explanation={C.explanation[lens]}
      quiz={<ChapterAfter slug="rds" lens={lens} quiz={C.quiz} sources={C.sources} />}
      quizCount={C.quiz.length}
      progress={progress}
      showAfterPlay={step === 'done'}
    />
  );
}
