import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ec2Content as C } from '@/content/vi/ec2';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider, useProgress } from '@/lib/ProgressProvider';
import { createManualScheduler } from '@/lib/scheduler';
import { GOAL_RPS, INSTANCE_SPECS, LAUNCH_SEC, STOP_SEC, type InstanceType } from '@/sim/ec2/constants';
import { Ec2Chapter } from './Ec2Chapter';
import { ViLocale } from '@/test/ViLocale';

function CompletedProbe() {
  const { progress } = useProgress();
  return <output data-testid="completed">{progress.completed.join(',')}</output>;
}

function setup(lens: 'nontech' | 'tech' = 'tech') {
  const scheduler = createManualScheduler();
  const utils = render(
    <ProgressProvider storage={null}>
      <Ec2Chapter initialLens={lens} scheduler={scheduler} />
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

const scene = () => screen.getByTestId('ec2-scene');
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const pick = (t: InstanceType, lens: 'nontech' | 'tech' = 'tech') =>
  fireEvent.click(screen.getByRole('button', { name: new RegExp(C.ui.sizeName[lens][t].replace('.', '\\.')) }));

function setTraffic(value: number) {
  fireEvent.change(screen.getByRole('slider'), { target: { value: String(value) } });
}

function playToDone(run: (s: number) => void, size: InstanceType = 'm5.xlarge') {
  press(C.ui.actions.tech.launch);
  run(LAUNCH_SEC + 3);
  setTraffic(GOAL_RPS);
  press(C.ui.actions.tech.stop);
  run(STOP_SEC + 3);
  pick(size);
  press(C.ui.actions.tech.start);
  run(LAUNCH_SEC + 3);
}

describe('Ec2Chapter', () => {
  it('literal walkthrough reaches done', () => {
    const { run } = setup();
    expect(screen.getByText(C.steps.tech.choose)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: new RegExp(C.ui.sizeName.tech['m5.large'].replace('.', '\\.')) })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    press(C.ui.actions.tech.launch);
    expect(screen.getByText(C.steps.tech.launch)).toBeInTheDocument();
    expect(scene()).toHaveAttribute('data-status', 'pending');

    run(LAUNCH_SEC + 3);
    expect(scene()).toHaveAttribute('data-status', 'running');
    expect(screen.getByText(C.steps.tech.traffic)).toBeInTheDocument();

    setTraffic(GOAL_RPS);
    expect(screen.getByText(C.steps.tech.resize)).toBeInTheDocument();

    press(C.ui.actions.tech.stop);
    expect(screen.getByText(C.steps.tech.resize)).toBeInTheDocument();
    run(STOP_SEC + 3);
    expect(scene()).toHaveAttribute('data-status', 'stopped');

    pick('m5.xlarge');
    press(C.ui.actions.tech.start);
    expect(screen.getByText(C.steps.tech.resize)).toBeInTheDocument();
    expect(screen.queryByText(C.success.tech)).toBeNull();

    run(LAUNCH_SEC + 3);
    expect(screen.getByText(C.steps.tech.done)).toBeInTheDocument();
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(C.ui.oversized.tech))).toBeNull();
  });

  it('picking the biggest size adds the cost note to success', () => {
    const { run } = setup();
    playToDone(run, 'm5.2xlarge');
    expect(screen.getByText(new RegExp(C.ui.oversized.tech))).toBeInTheDocument();
  });

  it('hint when changing size while running', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    setTraffic(GOAL_RPS);
    pick('m5.xlarge');
    expect(screen.getByText(C.hints.tech.resize!)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: new RegExp(C.ui.sizeName.tech['m5.large'].replace('.', '\\.')) })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('hint when changing size while pending', () => {
    setup();
    press(C.ui.actions.tech.launch);
    pick('m5.xlarge');
    expect(screen.getByText(C.hints.tech.resize!)).toBeInTheDocument();
  });

  it('hint when traffic below the goal', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    expect(screen.getByText(C.hints.tech.traffic!)).toBeInTheDocument();
    setTraffic(GOAL_RPS - 1);
    expect(screen.getByText(C.hints.tech.traffic!)).toBeInTheDocument();
    setTraffic(GOAL_RPS);
    expect(screen.queryByText(C.hints.tech.traffic!)).toBeNull();
  });

  it('biggest size with traffic above its capacity asks to lower traffic', () => {
    const { run } = setup();
    pick('m5.2xlarge');
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    setTraffic(70);
    expect(screen.getByText(C.ui.tooMuchTraffic.tech(INSTANCE_SPECS['m5.2xlarge'].capacityRps))).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(C.success.tech))).toBeNull();
    setTraffic(INSTANCE_SPECS['m5.2xlarge'].capacityRps);
    expect(screen.getByText(new RegExp(C.success.tech))).toBeInTheDocument();
  });

  it('bigger size launched first still lands in resize when overloaded', () => {
    const { run } = setup();
    pick('m5.xlarge');
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    setTraffic(40);
    expect(screen.getByText(C.steps.tech.resize)).toBeInTheDocument();
    expect(screen.getByText(C.ui.needBigger.tech(40, INSTANCE_SPECS['m5.xlarge'].capacityRps))).toBeInTheDocument();
    setTraffic(30);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('traffic above every size asks to lower it', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    setTraffic(70);
    expect(screen.getByText(C.ui.tooMuchTraffic.tech(INSTANCE_SPECS['m5.2xlarge'].capacityRps))).toBeInTheDocument();
  });

  it('stopped on the same size nudges to pick a bigger one', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    setTraffic(GOAL_RPS);
    press(C.ui.actions.tech.stop);
    run(STOP_SEC + 3);
    expect(screen.getByText(C.ui.pickBigger.tech)).toBeInTheDocument();
    pick('m5.xlarge');
    expect(screen.queryByText(C.ui.pickBigger.tech)).toBeNull();
  });

  it('stopping before overloading stays in resize', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    press(C.ui.actions.tech.stop);
    expect(screen.getByText(C.ui.resizeNeutral.tech)).toBeInTheDocument();
    run(STOP_SEC + 3);
    pick('m5.xlarge');
    press(C.ui.actions.tech.start);
    expect(screen.getByText(C.ui.resizeNeutral.tech)).toBeInTheDocument();
    run(LAUNCH_SEC + 3);
    setTraffic(GOAL_RPS);
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
  });

  it('stopping at low traffic before any overload never claims requests are dropping', () => {
    for (const lens of ['tech', 'nontech'] as const) {
      const { run, unmount } = setup(lens);
      press(C.ui.actions[lens].launch);
      run(LAUNCH_SEC + 3);
      setTraffic(10);
      press(C.ui.actions[lens].stop);
      expect(screen.queryByText(C.steps[lens].resize)).toBeNull();
      expect(screen.getByText(C.ui.resizeNeutral[lens])).toBeInTheDocument();
      unmount();
    }
  });

  it('resize copy names dropped requests once overloaded at goal traffic', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(LAUNCH_SEC + 3);
    setTraffic(GOAL_RPS);
    expect(screen.getByText(C.steps.tech.resize)).toBeInTheDocument();
    press(C.ui.actions.tech.stop);
    expect(screen.getByText(C.steps.tech.resize)).toBeInTheDocument();
  });

  it('buttons follow status', () => {
    const { run } = setup();
    const btn = (name: string) => screen.getByRole('button', { name });
    expect(btn(C.ui.actions.tech.launch)).toBeEnabled();
    expect(btn(C.ui.actions.tech.stop)).toBeDisabled();
    expect(btn(C.ui.actions.tech.start)).toBeDisabled();
    press(C.ui.actions.tech.launch);
    expect(btn(C.ui.actions.tech.launch)).toBeDisabled();
    expect(btn(C.ui.actions.tech.stop)).toBeDisabled();
    run(LAUNCH_SEC + 3);
    expect(btn(C.ui.actions.tech.stop)).toBeEnabled();
    press(C.ui.actions.tech.stop);
    run(STOP_SEC + 3);
    expect(btn(C.ui.actions.tech.start)).toBeEnabled();
    expect(btn(C.ui.actions.tech.stop)).toBeDisabled();
  });

  it('shows status badge, cost meter and pricing link', () => {
    setup('nontech');
    expect(screen.getByTestId('ec2-status')).toHaveTextContent(C.ui.status.nontech.none);
    expect(screen.getByText(C.ui.costLabel.nontech)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: C.ui.pricingLink.nontech })).toHaveAttribute('href', C.ui.pricingUrl);
    expect(screen.getAllByText(C.ui.relativePrice.nontech(4)).length).toBe(1);
  });

  it('toggle mid-sim keeps state', () => {
    const { run } = setup();
    press(C.ui.actions.tech.launch);
    run(30);

    const before = {
      time: scene().getAttribute('data-sim-time'),
      status: scene().getAttribute('data-status'),
      remaining: scene().getAttribute('data-remaining'),
      cost: scene().getAttribute('data-cost'),
      nodes: Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id')),
    };
    expect(before.status).toBe('pending');
    expect(Number(before.remaining)).toBeGreaterThan(0);
    expect(Number(before.remaining)).toBeLessThan(LAUNCH_SEC);
    expect(before.nodes).toContain('i-1');

    const lensSwitch = screen.getByRole('switch', { name: siteContent.chapter.lensSwitch });
    fireEvent.click(lensSwitch);

    expect(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch })).toHaveAttribute('aria-checked', 'false');
    expect(scene().getAttribute('data-sim-time')).toBe(before.time);
    expect(scene().getAttribute('data-status')).toBe(before.status);
    expect(scene().getAttribute('data-remaining')).toBe(before.remaining);
    expect(scene().getAttribute('data-cost')).toBe(before.cost);
    expect(Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id'))).toEqual(before.nodes);
    expect(screen.getByText(C.steps.nontech.launch)).toBeInTheDocument();
    expect(screen.getByTestId('ec2-status')).toHaveTextContent(C.ui.status.nontech.pending);
  });

  it('completing quiz marks ec2 done', () => {
    const { run } = setup();
    playToDone(run);
    expect(screen.getByTestId('completed')).toHaveTextContent('');

    for (const q of C.quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
    }

    expect(screen.getByTestId('completed')).toHaveTextContent('ec2');
  });

  it('starts on step 1 of 4 with the explanation and quiz locked', () => {
    setup();
    expect(screen.getByText(siteContent.chapter.progress(1, 4))).toBeInTheDocument();
    expect(screen.getByTestId('locked-teaser')).toHaveTextContent(siteContent.chapter.locked.title(C.quiz.length));
  });
});
