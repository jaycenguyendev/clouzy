import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { scalingContent as C } from '@/content/vi/scaling';
import { chapters } from '@/content/vi/chapters';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider, useProgress } from '@/lib/ProgressProvider';
import { createManualScheduler } from '@/lib/scheduler';
import { ScalingChapter } from './ScalingChapter';
import { ViLocale } from '@/test/ViLocale';

function CompletedProbe() {
  const { progress } = useProgress();
  return <output data-testid="completed">{progress.completed.join(',')}</output>;
}

function setup(lens: 'nontech' | 'tech' = 'tech') {
  const scheduler = createManualScheduler();
  const utils = render(
    <ProgressProvider storage={null}>
      <ScalingChapter initialLens={lens} scheduler={scheduler} />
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

const node = (id: string) => document.querySelector(`[data-node-id="${id}"]`);
const slotButton = (id: string) => document.querySelector(`[data-node-id="${id}"] [role="button"]`)!;

function raiseTraffic(value: number) {
  fireEvent.change(screen.getByRole('slider'), { target: { value: String(value) } });
}

function placeLoadBalancer() {
  raiseTraffic(50);
  fireEvent.click(screen.getByRole('button', { name: C.ui.paletteLb.tech }));
  fireEvent.click(slotButton('slot-lb'));
}

function placeSecondInstance() {
  fireEvent.click(screen.getByRole('button', { name: C.ui.paletteInstance.tech }));
  fireEvent.click(slotButton('slot-instance'));
}

describe('ScalingChapter', () => {
  it('cannot skip steps', () => {
    setup();
    expect(screen.getByText(C.steps.tech.single)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: C.ui.paletteLb.tech })).toBeNull();
    expect(screen.queryByRole('button', { name: C.ui.paletteInstance.tech })).toBeNull();
    expect(screen.queryByRole('switch', { name: C.ui.autoScalingLabel.tech })).toBeNull();
  });

  it('dropping requests unlocks the load balancer step', () => {
    setup();
    raiseTraffic(50);
    expect(screen.getByText(C.steps.tech.placeLb)).toBeInTheDocument();
    raiseTraffic(5);
    expect(screen.getByText(C.steps.tech.placeLb)).toBeInTheDocument();
  });

  it('tap-to-place', () => {
    setup();
    placeLoadBalancer();
    expect(node('lb')).not.toBeNull();
    expect(screen.getByText(C.steps.tech.addInstance)).toBeInTheDocument();
  });

  it('tap outside cancels', () => {
    setup();
    raiseTraffic(50);
    fireEvent.click(screen.getByRole('button', { name: C.ui.paletteLb.tech }));
    fireEvent.click(screen.getByTestId('scene-background'));
    fireEvent.click(slotButton('slot-lb'));
    expect(node('lb')).toBeNull();
  });

  it('tapping a slot without a selection does nothing', () => {
    setup();
    raiseTraffic(50);
    fireEvent.click(slotButton('slot-lb'));
    expect(node('lb')).toBeNull();
  });

  it('toggle mid-sim keeps sim state', () => {
    const { run } = setup();
    placeLoadBalancer();
    placeSecondInstance();
    fireEvent.click(screen.getByRole('switch', { name: C.ui.autoScalingLabel.tech }));
    run(75);

    const ids = () => Array.from(document.querySelectorAll('[data-node-id^="i-"]')).map((n) => n.getAttribute('data-node-id'));
    const scene = () => screen.getByTestId('scaling-scene');
    const idsBefore = ids();
    const timeBefore = scene().getAttribute('data-sim-time');
    const pendingBefore = scene().getAttribute('data-pending');
    expect(Number(pendingBefore)).toBeGreaterThan(0);

    const lensSwitch = screen.getByRole('switch', { name: siteContent.chapter.lensSwitch });
    expect(lensSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(lensSwitch);

    expect(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch })).toHaveAttribute('aria-checked', 'false');
    expect(ids()).toEqual(idsBefore);
    expect(scene().getAttribute('data-sim-time')).toBe(timeBefore);
    expect(scene().getAttribute('data-pending')).toBe(pendingBefore);
    expect(screen.getByText(C.steps.nontech.autoscale)).toBeInTheDocument();
  });

  it('completing quiz marks chapter done', () => {
    const { run } = setup();
    placeLoadBalancer();
    placeSecondInstance();
    fireEvent.click(screen.getByRole('switch', { name: C.ui.autoScalingLabel.tech }));
    run(250);

    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
    expect(screen.getByTestId('completed')).toHaveTextContent('');
    expect(within(screen.getByTestId('progress-rail')).queryByRole('link')).not.toBeInTheDocument();

    for (const q of C.quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
    }

    expect(screen.getByTestId('completed')).toHaveTextContent('scaling');
    const az = chapters.find((c) => c.slug === 'az')!;
    const nextName = siteContent.chapter.nextChapter(6, az.title.tech);
    const [endLink, railLink] = screen.getAllByRole('link', { name: nextName });
    expect(endLink).toHaveAttribute('href', '/vi/chapters/az/');
    expect(within(screen.getByTestId('progress-rail')).getByRole('link', { name: nextName })).toBe(railLink);
    expect(railLink).toHaveAttribute('href', '/vi/chapters/az/');
    expect(screen.getByRole('link', { name: siteContent.chapter.backToJourney })).toHaveAttribute('href', expect.stringMatching(/^\/vi\/journey\/?$/));
  });

  it('guides the learner when traffic is too low to scale out', () => {
    const { run } = setup();
    raiseTraffic(21);
    fireEvent.click(screen.getByRole('button', { name: C.ui.paletteLb.tech }));
    fireEvent.click(slotButton('slot-lb'));
    placeSecondInstance();
    fireEvent.click(screen.getByRole('switch', { name: C.ui.autoScalingLabel.tech }));
    run(120);
    expect(screen.getByText(C.hints.tech.autoscale!)).toBeInTheDocument();
    expect(screen.queryByText(C.success.tech)).toBeNull();

    raiseTraffic(60);
    expect(screen.queryByText(C.hints.tech.autoscale!)).toBeNull();
    run(250);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('the lens switch keeps one name in both lenses', () => {
    setup('nontech');
    const lensSwitch = screen.getByRole('switch', { name: siteContent.chapter.lensSwitch });
    expect(lensSwitch).toHaveAttribute('aria-checked', 'false');
  });

  it('no low-traffic hint while new instances are still starting', () => {
    const { run } = setup();
    placeLoadBalancer();
    raiseTraffic(60);
    placeSecondInstance();
    fireEvent.click(screen.getByRole('switch', { name: C.ui.autoScalingLabel.tech }));
    run(75);
    expect(Number(screen.getByTestId('scaling-scene').getAttribute('data-pending'))).toBeGreaterThan(0);
    expect(screen.queryByText(C.hints.tech.autoscale!)).toBeNull();
  });

  it('starts on step 1 of 4 with the explanation and quiz locked', () => {
    setup();
    expect(screen.getByText(siteContent.chapter.progress(1, 4))).toBeInTheDocument();
    expect(screen.getByTestId('locked-teaser')).toHaveTextContent(siteContent.chapter.locked.title(C.quiz.length));
  });
});
