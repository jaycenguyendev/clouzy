import type { AzStep } from '@/content/types';
import { createInitialState, failZone, moveInstance, restoreZone } from '@/sim/az/engine';
import type { AzState, ZoneId } from '@/sim/az/types';

const ZONES: readonly ZoneId[] = ['a', 'b', 'c'];
const LESSON_ZONE: ZoneId = 'a';

export interface AzUi {
  sim: AzState;
  acknowledged: boolean;
}

export type AzUiAction =
  | { kind: 'fail' }
  | { kind: 'restore' }
  | { kind: 'move'; id: string; zone: ZoneId }
  | { kind: 'acknowledge' };

export function initialUi(): AzUi {
  return { sim: createInitialState(), acknowledged: false };
}

// The engine only counts a survival when the failed zone held an instance, so "spread" means one
// instance stays in AZ-a and another sits elsewhere; emptying AZ-a would make "fail AZ-a again" a dead end.
function spreadAcrossLessonZone(s: AzState): boolean {
  const inLesson = s.instances.filter((i) => i.zone === LESSON_ZONE).length;
  return inLesson > 0 && inLesson < s.instances.length;
}

export function azStep(ui: AzUi): AzStep {
  const s = ui.sim;
  if (s.seen.survived) return ui.acknowledged ? 'done' : 'region';
  if (!s.seen.outage || !s.zonesUp[LESSON_ZONE]) return 'concentrated';
  if (!spreadAcrossLessonZone(s)) return 'spread';
  return 'failAgain';
}

export function availableActions(ui: AzUi): AzUiAction[] {
  const step = azStep(ui);
  if (step === 'concentrated' || step === 'failAgain') {
    return [ui.sim.zonesUp[LESSON_ZONE] ? { kind: 'fail' } : { kind: 'restore' }];
  }
  if (step === 'spread') {
    return ui.sim.instances.flatMap((i) => ZONES.map((zone) => ({ kind: 'move' as const, id: i.id, zone })));
  }
  if (step === 'region') return [{ kind: 'acknowledge' }];
  return [];
}

export function applyUiAction(ui: AzUi, action: AzUiAction): AzUi {
  switch (action.kind) {
    case 'fail':
      return { ...ui, sim: failZone(ui.sim, LESSON_ZONE) };
    case 'restore':
      return { ...ui, sim: restoreZone(ui.sim, LESSON_ZONE) };
    case 'move':
      return { ...ui, sim: moveInstance(ui.sim, action.id, action.zone) };
    case 'acknowledge':
      return { ...ui, acknowledged: true };
  }
}

export function nextAction(ui: AzUi): AzUiAction | null {
  const step = azStep(ui);
  if (step === 'spread') {
    const mover = [...ui.sim.instances].reverse().find((i) => i.zone === LESSON_ZONE);
    return mover ? { kind: 'move', id: mover.id, zone: 'b' } : null;
  }
  return availableActions(ui)[0] ?? null;
}
