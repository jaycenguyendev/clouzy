import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { s3Content as C } from '@/content/vi/s3';
import { siteContent } from '@/content/vi/site';
import { ProgressProvider, useProgress } from '@/lib/ProgressProvider';
import { objectUrl } from '@/sim/s3/engine';
import { S3Chapter } from './S3Chapter';
import { ViLocale } from '@/test/ViLocale';

type Lens = 'nontech' | 'tech';

function CompletedProbe() {
  const { progress } = useProgress();
  return <output data-testid="completed">{progress.completed.join(',')}</output>;
}

function setup(lens: Lens = 'tech') {
  return render(
    <ProgressProvider storage={null}>
      <S3Chapter initialLens={lens} />
      <CompletedProbe />
    </ProgressProvider>,
    { wrapper: ViLocale },
  );
}

const fileButton = (id: string, lens: Lens = 'tech') => screen.getByRole('button', { name: C.ui.fileName[lens][id] });
const bucket = (lens: Lens = 'tech') => screen.getByRole('button', { name: C.ui.bucketTarget[lens] });
const tickets = () => screen.queryAllByTestId('s3-ticket');

function upload(id: string, lens: Lens = 'tech') {
  fireEvent.click(fileButton(id, lens));
  fireEvent.click(bucket(lens));
}

const nodeIds = () => Array.from(document.querySelectorAll('[data-node-id]')).map((n) => n.getAttribute('data-node-id'));

describe('S3Chapter', () => {
  it('literal walkthrough reaches done', () => {
    setup();
    expect(screen.getByText(C.steps.tech.upload)).toBeInTheDocument();
    expect(tickets()).toHaveLength(0);

    upload('photo');
    expect(tickets()).toHaveLength(1);
    expect(tickets()[0]).toHaveTextContent('anh/banh-mi.jpg');
    expect(tickets()[0]).toHaveTextContent(objectUrl('anh/banh-mi.jpg'));
    expect(screen.getByText(C.steps.tech.upload)).toBeInTheDocument();

    upload('menu');
    expect(tickets()).toHaveLength(2);
    expect(screen.getByText(C.steps.tech.retrieve)).toBeInTheDocument();
    expect(screen.queryByText(C.success.tech)).toBeNull();

    fireEvent.click(within(tickets()[1]).getByRole('button', { name: C.ui.retrieve.tech('menu.pdf') }));
    expect(screen.getByText(C.steps.tech.done)).toBeInTheDocument();
    expect(screen.getByText(C.success.tech)).toBeInTheDocument();
    expect(screen.getByText(C.ui.retrieved.tech('menu.pdf'))).toBeInTheDocument();
  });

  it('tickets cannot be redeemed before the second upload', () => {
    setup();
    upload('photo');
    expect(within(tickets()[0]).getByRole('button', { name: C.ui.retrieve.tech('anh/banh-mi.jpg') })).toBeDisabled();
    expect(screen.queryByText(C.success.tech)).toBeNull();
  });

  it('tapping or pressing Enter on the bucket with no file selected asks to pick a file first', () => {
    for (const lens of ['tech', 'nontech'] as const) {
      const { unmount } = setup(lens);
      expect(screen.queryByText(C.ui.pickFileFirst[lens])).toBeNull();
      fireEvent.click(bucket(lens));
      expect(screen.getByText(C.ui.pickFileFirst[lens])).toBeInTheDocument();
      fireEvent.click(fileButton('photo', lens));
      expect(screen.queryByText(C.ui.pickFileFirst[lens])).toBeNull();
      fireEvent.click(bucket(lens));
      expect(tickets()).toHaveLength(1);
      expect(screen.queryByText(C.ui.pickFileFirst[lens])).toBeNull();
      fireEvent.keyDown(bucket(lens), { key: 'Enter' });
      expect(screen.getByText(C.ui.pickFileFirst[lens])).toBeInTheDocument();
      unmount();
    }
  });

  it('bucket drop target has a focus-visible ring', () => {
    setup();
    const ring = bucket().querySelector('[data-part="focus-ring"]');
    expect(ring).not.toBeNull();
    expect(bucket()).toHaveClass('group');
    expect(ring).toHaveClass('opacity-0', 'group-focus-visible:opacity-100');
  });

  it('hint after one upload', () => {
    setup();
    expect(screen.queryByText(C.hints.tech.upload!)).toBeNull();
    upload('photo');
    expect(screen.getByText(C.hints.tech.upload!)).toBeInTheDocument();
    upload('menu');
    expect(screen.queryByText(C.hints.tech.upload!)).toBeNull();
  });

  it('hint stays when the second upload only overwrites the first', () => {
    setup();
    upload('photo');
    upload('photo-new');
    expect(tickets()).toHaveLength(1);
    expect(screen.getByText(C.steps.tech.upload)).toBeInTheDocument();
    expect(screen.getByText(C.hints.tech.upload!)).toBeInTheDocument();
    expect(C.hints.tech.upload!).toMatch(/key khác/);
    expect(C.hints.nontech.upload!).toMatch(/tên khác/);
  });

  it('overwrite keeps one ticket', () => {
    setup();
    upload('photo');
    expect(screen.queryByText(C.ui.overwritten.tech(2))).toBeNull();
    upload('photo-new');
    expect(tickets()).toHaveLength(1);
    expect(tickets()[0]).toHaveTextContent('anh/banh-mi.jpg');
    expect(within(tickets()[0]).getByText(C.ui.overwritten.tech(2))).toBeInTheDocument();
    expect(nodeIds().filter((id) => id?.startsWith('obj-'))).toEqual(['obj-anh/banh-mi.jpg']);
  });

  it('newer photo is offered only after the first photo is in the bucket', () => {
    setup();
    expect(screen.queryByRole('button', { name: C.ui.fileName.tech['photo-new'] })).toBeNull();
    upload('photo');
    expect(fileButton('photo-new')).toBeInTheDocument();
  });

  it('toggle mid-flow keeps objects', () => {
    setup();
    upload('photo');
    upload('video');
    const before = { tickets: tickets().map((t) => t.textContent?.includes('anh/banh-mi.jpg')), nodes: nodeIds() };
    expect(before.nodes).toEqual(expect.arrayContaining(['obj-anh/banh-mi.jpg', 'obj-video/quang-cao.mp4']));

    fireEvent.click(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch }));

    expect(screen.getByRole('switch', { name: siteContent.chapter.lensSwitch })).toHaveAttribute('aria-checked', 'false');
    expect(tickets()).toHaveLength(2);
    expect(tickets()[0]).toHaveTextContent('anh/banh-mi.jpg');
    expect(tickets()[1]).toHaveTextContent('video/quang-cao.mp4');
    expect(nodeIds().filter((id) => id?.startsWith('obj-'))).toEqual(['obj-anh/banh-mi.jpg', 'obj-video/quang-cao.mp4']);
    expect(screen.getByText(C.steps.nontech.retrieve)).toBeInTheDocument();

    upload('menu', 'nontech');
    expect(tickets()).toHaveLength(3);
  });

  it('completing quiz marks s3 done', () => {
    setup();
    upload('photo');
    upload('menu');
    fireEvent.click(within(tickets()[0]).getByRole('button', { name: C.ui.retrieve.tech('anh/banh-mi.jpg') }));
    expect(screen.getByTestId('completed')).toHaveTextContent('');

    for (const q of C.quiz) {
      const correct = q.options.find((o) => o.id === q.correctId)!;
      fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
    }

    expect(screen.getByTestId('completed')).toHaveTextContent('s3');
  });

  it('starts on step 1 of 2 with the explanation and quiz locked', () => {
    setup();
    expect(screen.getByText(siteContent.chapter.progress(1, 2))).toBeInTheDocument();
    expect(screen.getByTestId('locked-teaser')).toHaveTextContent(siteContent.chapter.locked.title(C.quiz.length));
  });
});
