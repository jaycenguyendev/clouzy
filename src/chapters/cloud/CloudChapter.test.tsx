import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cloudContent as C } from '@/content/vi/cloud';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider, useProgress } from '@/lib/ProgressProvider';
import { createManualScheduler } from '@/lib/scheduler';
import { CLOUD_ADJUST_SEC, HIGH_DEMAND, LOW_DEMAND } from '@/sim/cloud/constants';
import { CloudChapter } from './CloudChapter';
import { ViLocale } from '@/test/ViLocale';

function CompletedProbe() {
  const { progress } = useProgress();
  return <output data-testid="completed">{progress.completed.join(',')}</output>;
}

function setup(lens: 'nontech' | 'tech' = 'tech') {
  const scheduler = createManualScheduler();
  const utils = render(
    <ProgressProvider storage={null}>
      <CloudChapter initialLens={lens} scheduler={scheduler} />
      <CompletedProbe />
    </ProgressProvider>,
    { wrapper: ViLocale },
  );
  act(() => scheduler.advance(0));
  const run = (simSeconds: number) => {
    for (let t = 0; t < simSeconds; t += 3) act(() => scheduler.advance(100));
  };
  return { ...utils, scheduler, run };
}

const scene = () => screen.getByTestId('cloud-scene');

function setDemand(value: number) {
  fireEvent.change(screen.getByRole('slider'), { target: { value: String(value) } });
}

function playToDone(run: (s: number) => void) {
  setDemand(LOW_DEMAND);
  setDemand(HIGH_DEMAND);
  run(CLOUD_ADJUST_SEC + 3);
}

describe('CloudChapter', () => {
  it('literal walkthrough reaches done', () => {
    const { run } = setup();
    expect(screen.getByText(C.steps.tech.quiet)).toBeInTheDocument();

    setDemand(LOW_DEMAND);
    expect(screen.getByText(C.steps.tech.busy)).toBeInTheDocument();

    setDemand(HIGH_DEMAND);
    expect(screen.queryByText(C.success.tech)).toBeNull();
    expect(screen.getByText(C.steps.tech.busy)).toBeInTheDocument();

    run(CLOUD_ADJUST_SEC + 3);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
    expect(screen.getByText(C.steps.tech.done)).toBeInTheDocument();
  });

  it('reaching high demand first still waits in busy for the cloud to catch up', () => {
    const { run } = setup();
    setDemand(HIGH_DEMAND);
    expect(screen.getByText(C.steps.tech.quiet)).toBeInTheDocument();
    run(CLOUD_ADJUST_SEC + 3);
    setDemand(LOW_DEMAND);
    expect(screen.getByText(C.steps.tech.busy)).toBeInTheDocument();
    setDemand(HIGH_DEMAND + 10);
    expect(screen.queryByText(C.success.tech)).toBeNull();
    run(CLOUD_ADJUST_SEC + 3);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('hint when demand not high enough', () => {
    const { run } = setup();
    setDemand(LOW_DEMAND);
    setDemand(60);
    run(CLOUD_ADJUST_SEC + 3);
    expect(screen.getByText(C.hints.tech.busy!)).toBeInTheDocument();
    expect(screen.queryByText(C.success.tech)).toBeNull();

    setDemand(HIGH_DEMAND);
    expect(screen.queryByText(C.hints.tech.busy!)).toBeNull();
    run(CLOUD_ADJUST_SEC + 3);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('hint when demand not low enough', () => {
    setup();
    expect(screen.queryByText(C.hints.tech.quiet!)).toBeNull();
    setDemand(20);
    expect(screen.getByText(C.hints.tech.quiet!)).toBeInTheDocument();
    setDemand(LOW_DEMAND);
    expect(screen.queryByText(C.hints.tech.quiet!)).toBeNull();
    expect(screen.getByText(C.steps.tech.busy)).toBeInTheDocument();
  });

  it('hints show whenever demand is on the wrong side of the target, once moved in that step', () => {
    setup();
    setDemand(80);
    expect(screen.getByText(C.hints.tech.quiet!)).toBeInTheDocument();
    setDemand(30);
    expect(screen.getByText(C.hints.tech.quiet!)).toBeInTheDocument();
    setDemand(10);
    expect(screen.getByText(C.steps.tech.busy)).toBeInTheDocument();
    expect(screen.queryByText(C.hints.tech.busy!)).toBeNull();
    setDemand(40);
    expect(screen.getByText(C.hints.tech.busy!)).toBeInTheDocument();
  });

  it('stays done after dragging demand back down', () => {
    const { run } = setup();
    playToDone(run);
    setDemand(20);
    run(10);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('toggle mid-sim keeps state', () => {
    const { run } = setup();
    setDemand(80);
    run(30);

    const before = {
      time: scene().getAttribute('data-sim-time'),
      onprem: scene().getAttribute('data-cost-onprem'),
      cloud: scene().getAttribute('data-cost-cloud'),
      adjusting: scene().getAttribute('data-adjusting'),
      nodes: Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id')),
    };
    expect(Number(before.cloud)).toBeGreaterThan(0);
    expect(before.adjusting).toBe('true');

    const lensSwitch = screen.getByRole('switch', { name: siteContent.chapter.lensSwitch });
    expect(lensSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(lensSwitch);

    expect(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch })).toHaveAttribute('aria-checked', 'false');
    expect(scene().getAttribute('data-sim-time')).toBe(before.time);
    expect(scene().getAttribute('data-cost-onprem')).toBe(before.onprem);
    expect(scene().getAttribute('data-cost-cloud')).toBe(before.cloud);
    expect(scene().getAttribute('data-adjusting')).toBe(before.adjusting);
    expect(Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id'))).toEqual(before.nodes);
    expect(screen.getByText(C.steps.nontech.quiet)).toBeInTheDocument();
  });

  it('shows both cost meters with a relative-cost label', () => {
    setup('nontech');
    expect(screen.getByText(C.ui.costLabel.nontech)).toBeInTheDocument();
    expect(screen.getByTestId('cost-onprem')).toBeInTheDocument();
    expect(screen.getByTestId('cost-cloud')).toBeInTheDocument();
  });

  it('completing quiz marks cloud done', () => {
    const { run } = setup();
    playToDone(run);
    expect(screen.getByTestId('completed')).toHaveTextContent('');

    for (const q of C.quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
    }

    expect(screen.getByTestId('completed')).toHaveTextContent('cloud');
  });

  it('starts on step 1 of 2 with the explanation and quiz locked', () => {
    setup();
    expect(screen.getByText(siteContent.chapter.progress(1, 2))).toBeInTheDocument();
    expect(screen.getByTestId('locked-teaser')).toHaveTextContent(siteContent.chapter.locked.title(C.quiz.length));
  });

  it('unlocks the explanation and quiz once the simulation is done', () => {
    const { run } = setup();
    playToDone(run);
    expect(screen.getByText(siteContent.chapter.progress(2, 2))).toBeInTheDocument();
    expect(screen.queryByTestId('locked-teaser')).not.toBeInTheDocument();
    expect(screen.getByText(C.explanation.tech[0])).toBeInTheDocument();
  });
});
