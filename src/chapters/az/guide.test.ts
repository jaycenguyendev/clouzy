import { describe, expect, it } from 'vitest';
import { createInitialState } from '@/sim/az/engine';
import { applyUiAction, availableActions, azStep, initialUi, nextAction, type AzUi, type AzUiAction } from './guide';

const run = (ui: AzUi, actions: AzUiAction[]) => actions.reduce(applyUiAction, ui);
const key = (ui: AzUi) => JSON.stringify(ui);

function reachable(): AzUi[] {
  const seen = new Map<string, AzUi>([[key(initialUi()), initialUi()]]);
  const queue = [initialUi()];
  while (queue.length > 0) {
    const ui = queue.shift()!;
    for (const a of availableActions(ui)) {
      const next = applyUiAction(ui, a);
      if (!seen.has(key(next))) {
        seen.set(key(next), next);
        queue.push(next);
      }
    }
  }
  return [...seen.values()];
}

describe('az guide', () => {
  it('copy order walks concentrated, spread, failAgain, region, done', () => {
    let ui = initialUi();
    expect(azStep(ui)).toBe('concentrated');
    ui = run(ui, [{ kind: 'fail' }]);
    expect(ui.sim.seen.outage).toBe(true);
    expect(azStep(ui)).toBe('concentrated');
    ui = run(ui, [{ kind: 'restore' }]);
    expect(azStep(ui)).toBe('spread');
    ui = run(ui, [{ kind: 'move', id: 'i-2', zone: 'b' }]);
    expect(azStep(ui)).toBe('failAgain');
    ui = run(ui, [{ kind: 'fail' }]);
    expect(ui.sim.flow).toEqual({ served: 20, dropped: 10 });
    expect(azStep(ui)).toBe('region');
    ui = run(ui, [{ kind: 'acknowledge' }]);
    expect(azStep(ui)).toBe('done');
  });

  it('moving an instance to AZ-c also counts as spreading', () => {
    const ui = run(initialUi(), [{ kind: 'fail' }, { kind: 'restore' }, { kind: 'move', id: 'i-1', zone: 'c' }]);
    expect(azStep(ui)).toBe('failAgain');
    expect(azStep(run(ui, [{ kind: 'fail' }]))).toBe('region');
  });

  it('each step only offers its own controls', () => {
    const start = initialUi();
    expect(availableActions(start)).toEqual([{ kind: 'fail' }]);
    expect(availableActions(run(start, [{ kind: 'fail' }]))).toEqual([{ kind: 'restore' }]);
    const spread = run(start, [{ kind: 'fail' }, { kind: 'restore' }]);
    expect(availableActions(spread).every((a) => a.kind === 'move')).toBe(true);
    expect(availableActions(spread)).toHaveLength(6);
    expect(availableActions(run(spread, [{ kind: 'move', id: 'i-2', zone: 'b' }]))).toEqual([{ kind: 'fail' }]);
  });

  it('the only spread moves that do not advance are drops into AZ-a', () => {
    const spread = run(initialUi(), [{ kind: 'fail' }, { kind: 'restore' }]);
    for (const a of availableActions(spread)) {
      const stays = azStep(applyUiAction(spread, a)) === 'spread';
      expect(stays).toBe(a.kind === 'move' && a.zone === 'a');
    }
  });

  it('following the next action from any reachable state reaches done', () => {
    const states = reachable();
    expect(states.length).toBeGreaterThan(5);
    expect(states.some((ui) => azStep(ui) === 'done')).toBe(true);
    for (const start of states) {
      let ui = start;
      for (let i = 0; i < 6 && azStep(ui) !== 'done'; i++) {
        const action = nextAction(ui);
        expect(action, `${key(start)} at ${azStep(ui)}`).not.toBeNull();
        expect(availableActions(ui)).toContainEqual(action);
        ui = applyUiAction(ui, action!);
      }
      expect(azStep(ui), key(start)).toBe('done');
    }
  });

  it('initial state wraps the engine initial state', () => {
    expect(initialUi()).toEqual({ sim: createInitialState(), acknowledged: false });
  });
});
