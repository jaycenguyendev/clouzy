import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RdsAction } from '@/content/types';
import { rdsContent as C } from '@/content/vi/rds';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider, useProgress } from '@/lib/ProgressProvider';
import { RdsChapter } from './RdsChapter';
import { ViLocale } from '@/test/ViLocale';

type Lens = 'nontech' | 'tech';

function CompletedProbe() {
  const { progress } = useProgress();
  return <output data-testid="completed">{progress.completed.join(',')}</output>;
}

function setup(lens: Lens = 'tech') {
  return render(
    <ProgressProvider storage={null}>
      <RdsChapter initialLens={lens} />
      <CompletedProbe />
    </ProgressProvider>,
    { wrapper: ViLocale },
  );
}

const press = (action: RdsAction, lens: Lens = 'tech') =>
  fireEvent.click(screen.getByRole('button', { name: C.ui.actions[lens][action] }));

function placeDatabase(lens: Lens = 'tech') {
  fireEvent.click(screen.getByRole('button', { name: C.ui.paletteLabel[lens] }));
  fireEvent.click(screen.getByRole('button', { name: C.ui.slotLabel[lens] }));
}

const hint = () =>
  Array.from(document.querySelectorAll<HTMLElement>('p[role="status"]')).find((p) => p.className.includes('border-warn')) ?? null;
const scene = () => screen.getByTestId('rds-scene');
const nodeIds = () => Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id'));

describe('RdsChapter', () => {
  it('literal walkthrough reaches done', () => {
    setup();
    expect(screen.getByText(C.steps.tech.local)).toBeInTheDocument();

    press('order');
    expect(scene()).toHaveAttribute('data-local-orders', '1,0');
    press('lookup');
    expect(screen.getByText(C.ui.event.missing.tech('B', C.ui.orderName.tech('ord-1')))).toBeInTheDocument();
    press('replace');
    expect(screen.getByText(C.ui.event.replaced.tech('A', 'A2', 1))).toBeInTheDocument();
    expect(scene()).toHaveAttribute('data-local-orders', '0,0');

    expect(screen.getByText(C.steps.tech.placeDb)).toBeInTheDocument();
    for (const a of ['order', 'lookup', 'replace'] as const) {
      expect(screen.getByRole('button', { name: C.ui.actions.tech[a] })).toBeDisabled();
    }
    placeDatabase();

    expect(screen.getByText(C.steps.tech.shared)).toBeInTheDocument();
    expect(scene()).toHaveAttribute('data-mode', 'database');
    press('order');
    press('lookup');
    expect(screen.getByText(C.ui.event.found.tech('B', C.ui.orderName.tech('ord-2')))).toBeInTheDocument();
    expect(screen.queryByText(C.success.tech)).toBeNull();
    press('replace');

    expect(screen.getByText(C.steps.tech.done)).toBeInTheDocument();
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
    expect(scene()).toHaveAttribute('data-database', '1');
  });

  it('hint names the next action', () => {
    setup('nontech');
    expect(hint()).toBeNull();

    press('replace', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.next.nontech.local.order);
    press('order', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.next.nontech.local.lookup);
    press('lookup', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.next.nontech.local.replace);
    press('replace', 'nontech');
    expect(screen.getByText(C.steps.nontech.placeDb)).toBeInTheDocument();

    expect(hint()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: C.ui.slotLabel.nontech }));
    expect(hint()).toHaveTextContent(C.hints.nontech.placeDb!);
    placeDatabase('nontech');

    expect(hint()).toBeNull();
    press('replace', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.next.nontech.shared.order);
    press('order', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.next.nontech.shared.lookup);
    press('lookup', 'nontech');
    expect(hint()).toHaveTextContent(C.ui.next.nontech.shared.replace);
    press('replace', 'nontech');
    expect(hint()).toBeNull();
    expect(screen.getByText(C.success.nontech)).toBeInTheDocument();
  });

  it('toggle mid-flow keeps orders', () => {
    setup();
    press('order');
    press('order');
    press('lookup');
    const before = nodeIds();
    expect(scene()).toHaveAttribute('data-local-orders', '2,0');

    fireEvent.click(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch }));

    expect(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch })).toHaveAttribute('aria-checked', 'false');
    expect(nodeIds()).toEqual(before);
    expect(scene()).toHaveAttribute('data-local-orders', '2,0');
    expect(screen.getByText(C.ui.event.missing.nontech('B', C.ui.orderName.nontech('ord-2')))).toBeInTheDocument();
    expect(screen.getByText(C.steps.nontech.local)).toBeInTheDocument();

    press('replace', 'nontech');
    expect(screen.getByText(C.steps.nontech.placeDb)).toBeInTheDocument();
    placeDatabase('nontech');
    press('order', 'nontech');
    fireEvent.click(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch }));
    expect(scene()).toHaveAttribute('data-database', '1');
    expect(scene()).toHaveAttribute('data-mode', 'database');
    expect(screen.getByText(C.steps.tech.shared)).toBeInTheDocument();
  });

  it('completing quiz marks rds done', () => {
    setup();
    press('order');
    press('lookup');
    press('replace');
    placeDatabase();
    press('order');
    press('lookup');
    press('replace');
    expect(screen.getByTestId('completed')).toHaveTextContent('');

    for (const q of C.quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
    }

    expect(screen.getByTestId('completed')).toHaveTextContent('rds');
  });

  it('starts on step 1 of 3 with the explanation and quiz locked', () => {
    setup();
    expect(screen.getByText(siteContent.chapter.progress(1, 3))).toBeInTheDocument();
    expect(screen.getByTestId('locked-teaser')).toHaveTextContent(siteContent.chapter.locked.title(C.quiz.length));
  });
});
