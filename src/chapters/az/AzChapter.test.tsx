import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AzAction } from '@/content/types';
import { azContent as C } from '@/content/vi/az';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider, useProgress } from '@/lib/ProgressProvider';
import type { ZoneId } from '@/sim/az/types';
import { AzChapter } from './AzChapter';
import { ViLocale } from '@/test/ViLocale';

type Lens = 'nontech' | 'tech';

function CompletedProbe() {
  const { progress } = useProgress();
  return <output data-testid="completed">{progress.completed.join(',')}</output>;
}

function setup(lens: Lens = 'tech') {
  return render(
    <ProgressProvider storage={null}>
      <AzChapter initialLens={lens} />
      <CompletedProbe />
    </ProgressProvider>,
    { wrapper: ViLocale },
  );
}

const press = (action: AzAction, lens: Lens = 'tech') =>
  fireEvent.click(screen.getByRole('button', { name: C.ui.actions[lens][action] }));

const tapSlot = (zone: ZoneId, lens: Lens = 'tech') =>
  fireEvent.click(screen.getByRole('button', { name: C.ui.slotLabel[lens][zone] }));

function place(id: string, zone: ZoneId, lens: Lens = 'tech') {
  fireEvent.click(screen.getByRole('button', { name: C.ui.instanceName[lens](id) }));
  tapSlot(zone, lens);
}

const hint = () =>
  Array.from(document.querySelectorAll<HTMLElement>('p[role="status"]')).find((p) => p.className.includes('border-warn')) ?? null;
const scene = () => screen.getByTestId('az-scene');
const nodeIds = () => Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id'));

function walkToRegion(lens: Lens = 'tech') {
  press('fail', lens);
  press('restore', lens);
  place('i-2', 'b', lens);
  press('fail', lens);
}

describe('AzChapter', () => {
  it('literal walkthrough reaches done', () => {
    setup();
    expect(screen.getByText(C.steps.tech.concentrated)).toBeInTheDocument();
    expect(scene()).toHaveAttribute('data-instances', 'i-1:a,i-2:a');
    expect(screen.getByRole('button', { name: C.ui.actions.tech.restore })).toBeDisabled();

    press('fail');
    expect(scene()).toHaveAttribute('data-zones-up', 'b,c');
    expect(scene()).toHaveAttribute('data-served', '0');
    expect(screen.getByText(C.ui.event.failed.tech('a', 0, 30))).toBeInTheDocument();
    expect(screen.getByText(C.steps.tech.concentrated)).toBeInTheDocument();
    press('restore');

    expect(screen.getByText(C.steps.tech.spread)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: C.ui.actions.tech.fail })).toBeNull();
    place('i-2', 'b');
    expect(scene()).toHaveAttribute('data-instances', 'i-1:a,i-2:b');

    expect(screen.getByText(C.steps.tech.failAgain)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: C.ui.instanceName.tech('i-1') })).toBeNull();
    press('fail');
    expect(scene()).toHaveAttribute('data-served', '20');
    expect(screen.getByText(C.ui.event.failed.tech('a', 20, 30))).toBeInTheDocument();

    expect(screen.getByText(C.steps.tech.region)).toBeInTheDocument();
    expect(screen.getByTestId('region-map')).toBeInTheDocument();
    for (const r of C.ui.regionMap.regions) expect(screen.getByText(r.name.tech)).toBeInTheDocument();
    expect(screen.queryByText(C.success.tech)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: C.ui.acknowledge.tech }));

    expect(screen.getByText(C.steps.tech.done)).toBeInTheDocument();
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('spreading into AZ-c names AZ-c, never AZ-b, in failAgain and region copy', () => {
    for (const lens of ['tech', 'nontech'] as const) {
      const { unmount } = setup(lens);
      press('fail', lens);
      press('restore', lens);
      place('i-1', 'c', lens);
      expect(scene()).toHaveAttribute('data-instances', 'i-1:c,i-2:a');

      const failAgain = screen.getByText(C.ui.zoneSteps[lens].failAgain('c'));
      expect(failAgain).toHaveTextContent(C.ui.zoneName[lens].c);
      expect(failAgain).not.toHaveTextContent(C.ui.zoneName[lens].b);
      expect(screen.queryByText(C.steps[lens].failAgain)).toBeNull();

      press('fail', lens);
      const region = screen.getByText(C.ui.zoneSteps[lens].region('c'));
      expect(region).toHaveTextContent(C.ui.zoneName[lens].c);
      expect(region).not.toHaveTextContent(C.ui.zoneName[lens].b);
      expect(screen.queryByText(C.steps[lens].region)).toBeNull();
      unmount();
    }
  });

  it('hint when instances are still in one zone', () => {
    setup('nontech');
    expect(hint()).toBeNull();
    press('fail', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.hints.nontech.restore);
    press('restore', 'nontech');
    expect(hint()).toBeNull();

    tapSlot('b', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.hints.nontech.pickFirst);
    place('i-2', 'a', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.hints.nontech.oneZone);
    expect(scene()).toHaveAttribute('data-instances', 'i-1:a,i-2:a');
    expect(screen.getByText(C.steps.nontech.spread)).toBeInTheDocument();

    place('i-2', 'b', 'nontech');
    expect(hint()).toBeNull();
    expect(screen.getByText(C.steps.nontech.failAgain)).toBeInTheDocument();
  });

  it('toggle with a zone down keeps state', () => {
    setup();
    press('fail');
    const before = nodeIds();
    expect(scene()).toHaveAttribute('data-zones-up', 'b,c');
    expect(document.querySelector('[data-node-id="zone-a"] [data-down="true"]')).not.toBeNull();

    fireEvent.click(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch }));

    expect(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch })).toHaveAttribute('aria-checked', 'false');
    expect(nodeIds()).toEqual(before);
    expect(scene()).toHaveAttribute('data-zones-up', 'b,c');
    expect(scene()).toHaveAttribute('data-served', '0');
    expect(scene()).toHaveAttribute('data-instances', 'i-1:a,i-2:a');
    expect(document.querySelector('[data-node-id="zone-a"] [data-skin="nontech"] [data-down="true"]')).not.toBeNull();
    expect(screen.getByText(C.steps.nontech.concentrated)).toBeInTheDocument();
    expect(screen.getByText(C.ui.event.failed.nontech('a', 0, 30))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: C.ui.actions.nontech.restore })).toBeEnabled();

    press('restore', 'nontech');
    place('i-2', 'b', 'nontech');
    press('fail', 'nontech');
    fireEvent.click(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch }));
    expect(scene()).toHaveAttribute('data-zones-up', 'b,c');
    expect(scene()).toHaveAttribute('data-served', '20');
    expect(screen.getByText(C.steps.tech.region)).toBeInTheDocument();
  });

  it('completing quiz marks az done', () => {
    setup();
    walkToRegion();
    fireEvent.click(screen.getByRole('button', { name: C.ui.acknowledge.tech }));
    expect(screen.getByTestId('completed')).toHaveTextContent('');

    for (const q of C.quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
    }

    expect(screen.getByTestId('completed')).toHaveTextContent('az');
  });

  it('starts on step 1 of 4 with the explanation and quiz locked', () => {
    setup();
    expect(screen.getByText(siteContent.chapter.progress(1, 4))).toBeInTheDocument();
    expect(screen.getByTestId('locked-teaser')).toHaveTextContent(siteContent.chapter.locked.title(C.quiz.length));
  });
});
