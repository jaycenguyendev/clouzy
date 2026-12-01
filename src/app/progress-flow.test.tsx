import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ScalingChapter } from '@/chapters/scaling/ScalingChapter';
import { JourneyMap } from '@/components/JourneyMap';
import { chapters } from '@/content/vi/chapters';
import { scalingContent as C } from '@/content/vi/scaling';
import { ProgressProvider } from '@/lib/ProgressProvider';
import { STORAGE_KEY } from '@/lib/progress';
import { createManualScheduler } from '@/lib/scheduler';
import { ViLocale } from '@/test/ViLocale';

function playChapterToDone() {
  const scheduler = createManualScheduler();
  const view = render(
    <ProgressProvider>
      <ScalingChapter initialLens="tech" scheduler={scheduler} />
    </ProgressProvider>,
    { wrapper: ViLocale },
  );
  act(() => scheduler.advance(0));
  const slot = (id: string) => document.querySelector(`[data-node-id="${id}"] [role="button"]`)!;

  fireEvent.change(screen.getByRole('slider'), { target: { value: '60' } });
  fireEvent.click(screen.getByRole('button', { name: C.ui.paletteLb.tech }));
  fireEvent.click(slot('slot-lb'));
  fireEvent.click(screen.getByRole('button', { name: C.ui.paletteInstance.tech }));
  fireEvent.click(slot('slot-instance'));
  fireEvent.click(screen.getByRole('switch', { name: C.ui.autoScalingLabel.tech }));
  for (let t = 0; t < 250; t += 3) act(() => scheduler.advance(100));

  for (const q of C.quiz) {
    const correct = q.options.find((o) => o.id === q.correctId)!;
    fireEvent.click(screen.getByRole('button', { name: correct.label.tech }));
  }
  return view;
}

describe('progress flow through real localStorage', () => {
  beforeEach(() => localStorage.clear());

  it('finishing chapter 5 lights its journey stop after a reload', async () => {
    const chapter = playChapterToDone();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).completed).toEqual(['scaling']);
    chapter.unmount();

    render(
      <ProgressProvider>
        <JourneyMap />
      </ProgressProvider>,
      { wrapper: ViLocale },
    );
    const index = chapters.findIndex((c) => c.slug === 'scaling');
    await waitFor(() => expect(screen.getAllByRole('listitem')[index]).toHaveAttribute('data-state', 'done'));
  });
});
