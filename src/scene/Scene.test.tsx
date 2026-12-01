import { fireEvent, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { scalingContent } from '@/content/vi/scaling';
import { nodeLabels } from '@/content/vi/scene';
import type { Lens } from '@/lib/types';
import type { FlowStats } from '@/sim/scaling/types';
import { createSceneSkins } from './skins';
import type { SceneModel } from './types';
import { Scene } from './Scene';

const skins = createSceneSkins(nodeLabels);

const reducedMotion = { value: false };

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  return { ...actual, useReducedMotion: () => reducedMotion.value };
});

const model: SceneModel = {
  orientation: 'wide',
  width: 800,
  height: 500,
  nodes: [
    { id: 'clients', kind: 'clients', x: 80, y: 250, status: 'idle', load: 0 },
    { id: 'slot-lb', kind: 'slot', slotFor: 'loadBalancer', x: 300, y: 250, status: 'idle', load: 0 },
    { id: 'i-1', kind: 'instance', x: 560, y: 250, status: 'overloaded', load: 2.5 },
    { id: 'i-2', kind: 'instance', x: 560, y: 130, status: 'pending', load: 0 },
  ],
  edges: [{ id: 'clients-i-1', from: 'clients', to: 'i-1', active: true }],
};

const flow: FlowStats = { servedRps: 20, droppedRps: 30, perInstanceLoad: { 'i-1': 50, 'i-2': 0 } };

const labelsFor = (lens: Lens) => scalingContent.ui.slotLabels[lens];

function nodeElements(container: HTMLElement) {
  return Array.from(container.querySelectorAll<SVGGElement>('[data-node-id]'));
}

describe('Scene', () => {
  beforeEach(() => {
    reducedMotion.value = false;
  });

  it('lens switch keeps node identity', () => {
    const { container, rerender } = render(<Scene model={model} lens="tech" skins={skins} slotLabels={labelsFor('tech')} flow={flow} />);
    const before = nodeElements(container);
    expect(before.map((n) => n.dataset.nodeId)).toEqual(['clients', 'slot-lb', 'i-1', 'i-2']);

    rerender(<Scene model={model} lens="nontech" skins={skins} slotLabels={labelsFor('nontech')} flow={flow} />);
    const after = nodeElements(container);

    expect(after).toHaveLength(before.length);
    after.forEach((el, k) => {
      expect(el).toBe(before[k]);
      expect(el.querySelector('[data-skin="nontech"]')).not.toBeNull();
    });
  });

  it('slot activation', () => {
    const onSlotActivate = vi.fn();
    const onBackgroundActivate = vi.fn();
    const { container, getByTestId } = render(
      <Scene
        model={model}
        lens="nontech"
        skins={skins}
        slotLabels={labelsFor('nontech')}
        flow={flow}
        onSlotActivate={onSlotActivate}
        onBackgroundActivate={onBackgroundActivate}
      />,
    );

    fireEvent.click(container.querySelector('[data-node-id="slot-lb"] [role="button"]')!);
    expect(onSlotActivate).toHaveBeenCalledWith('slot-lb');
    expect(onBackgroundActivate).not.toHaveBeenCalled();

    fireEvent.click(getByTestId('scene-background'));
    expect(onBackgroundActivate).toHaveBeenCalledTimes(1);
  });

  it('slot is reachable by keyboard', () => {
    const onSlotActivate = vi.fn();
    const { container } = render(
      <Scene model={model} lens="tech" skins={skins} slotLabels={labelsFor('tech')} flow={flow} onSlotActivate={onSlotActivate} />,
    );
    const slot = container.querySelector<SVGElement>('[data-node-id="slot-lb"] [role="button"]')!;
    expect(slot).toHaveAttribute('tabindex', '0');
    expect(slot.getAttribute('aria-label')).toBeTruthy();
    fireEvent.keyDown(slot, { key: 'Enter' });
    expect(onSlotActivate).toHaveBeenCalledWith('slot-lb');
  });

  it('shows request dots when motion is allowed', () => {
    const { queryByTestId, container } = render(<Scene model={model} lens="tech" skins={skins} slotLabels={labelsFor('tech')} flow={flow} />);
    expect(queryByTestId('request-dots')).not.toBeNull();
    expect(container.querySelectorAll('[data-testid="load-bar"]')).toHaveLength(0);
  });

  it('reduced motion shows load bars instead of dots', () => {
    reducedMotion.value = true;
    const { queryByTestId, container } = render(<Scene model={model} lens="tech" skins={skins} slotLabels={labelsFor('tech')} flow={flow} />);
    expect(queryByTestId('request-dots')).toBeNull();
    expect(container.querySelectorAll('[data-testid="load-bar"]')).toHaveLength(2);
  });

  it('tapping a non-slot node also cancels', () => {
    const onBackgroundActivate = vi.fn();
    const onSlotActivate = vi.fn();
    const { container } = render(
      <Scene model={model} lens="tech" skins={skins} slotLabels={labelsFor('tech')} flow={flow} onSlotActivate={onSlotActivate} onBackgroundActivate={onBackgroundActivate} />,
    );
    fireEvent.click(container.querySelector('[data-node-id="clients"]')!);
    expect(onBackgroundActivate).toHaveBeenCalledTimes(1);
    fireEvent.click(container.querySelector('[data-node-id="slot-lb"] [role="button"]')!);
    expect(onBackgroundActivate).toHaveBeenCalledTimes(1);
    expect(onSlotActivate).toHaveBeenCalledWith('slot-lb');
  });
});
