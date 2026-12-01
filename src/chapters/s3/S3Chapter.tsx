'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { ChapterAfter } from '@/components/ChapterAfter';
import { ChapterFrame } from '@/components/ChapterFrame';
import { ChapterShell } from '@/components/ChapterShell';
import { chapterProgress } from '@/lib/chapterProgress';
import { Palette, type PaletteItem } from '@/components/Palette';
import type { S3Content, S3Step } from '@/content/types';
import { useContent } from '@/lib/LocaleProvider';
import type { Lens } from '@/lib/types';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { Scene } from '@/scene/Scene';
import type { Orientation, SceneModel } from '@/scene/types';
import * as engine from '@/sim/s3/engine';
import { layoutS3 } from '@/sim/s3/layout';
import type { S3State } from '@/sim/s3/types';
import { BUCKET_ART, createS3Skins } from './skins';

const SCENE_VIEWBOX: Record<Orientation, string> = { wide: '310 70 460 310', tall: '30 185 340 310' };
const BUCKET_SLOT = 'slot-bucket';
const GOAL_OBJECTS = 2;

// The layout reserves room for an in-scene file tray, but the tray here is the Palette (real buttons with
// drag and tap), so file nodes and their edges are dropped to avoid drawing every file twice.
function withoutFileTray(model: SceneModel): SceneModel {
  return {
    ...model,
    nodes: model.nodes.filter((n) => n.kind !== 'file'),
    edges: model.edges.filter((e) => !e.from.startsWith('file-')),
  };
}

function displayName(ui: S3Content['ui'], lens: Lens, s: S3State, key: string) {
  const fileId = s.objects[key]?.fileId;
  return lens === 'nontech' && fileId ? ui.fileName.nontech[fileId] : key;
}

function BucketOverlay({
  model,
  lens,
  viewBox,
  selected,
  onActivate,
  retrieval,
}: {
  model: SceneModel;
  lens: Lens;
  viewBox: string;
  selected: boolean;
  onActivate(): void;
  retrieval: { key: string; count: number } | null;
}) {
  const C = useContent().s3;
  const reduced = useReducedMotion() ?? false;
  const bucket = model.nodes.find((n) => n.kind === 'bucket')!;
  const art = BUCKET_ART[model.orientation];
  const accent = lens === 'tech' ? 'stroke-tech' : 'stroke-nontech';
  const from = retrieval ? model.nodes.find((n) => n.id === `obj-${retrieval.key}`) : undefined;
  const exitY = bucket.y + art.top - 70;
  return (
    <svg viewBox={viewBox} className="pointer-events-none absolute inset-0 h-full w-full">
      {from && (
        <motion.g
          key={retrieval!.count}
          aria-hidden
          initial={{ x: from.x, y: from.y, opacity: 1, scale: 1 }}
          animate={reduced ? { opacity: [1, 0] } : { x: from.x, y: exitY, opacity: [1, 1, 0], scale: 1.2 }}
          transition={{ duration: reduced ? 0.6 : 1.1, ease: 'easeOut' }}
        >
          <rect x={-18} y={-22} width={36} height={30} rx={6} className="fill-glow" style={{ filter: 'drop-shadow(0 0 8px var(--glow))' }} />
        </motion.g>
      )}
      <g
        data-node-id={BUCKET_SLOT}
        role="button"
        tabIndex={0}
        aria-label={C.ui.bucketTarget[lens]}
        className="group cursor-pointer outline-none"
        style={{ pointerEvents: 'auto' }}
        onClick={onActivate}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onActivate();
          }
        }}
      >
        <rect
          data-part="focus-ring"
          x={bucket.x + art.left - 14}
          y={bucket.y + art.top - 22}
          width={art.right - art.left + 28}
          height={art.bottom - art.top + 36}
          rx={22}
          fill="none"
          className="stroke-glow opacity-0 group-focus-visible:opacity-100"
          strokeWidth={3}
        />
        <motion.rect
          x={bucket.x + art.left - 8}
          y={bucket.y + art.top - 16}
          width={art.right - art.left + 16}
          height={art.bottom - art.top + 24}
          rx={18}
          fill="transparent"
          className={accent}
          strokeWidth={2.5}
          strokeDasharray="10 8"
          animate={selected && !reduced ? { opacity: [0.3, 1, 0.3] } : { opacity: selected ? 1 : 0 }}
          transition={selected && !reduced ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
        />
      </g>
    </svg>
  );
}

export function S3Chapter({ initialLens }: { initialLens: Lens }) {
  const C = useContent().s3;
  const { files } = C.ui;
  const [lens, setLens] = useState<Lens>(initialLens);
  const [state, setState] = useState<S3State>(engine.createInitialState);
  const [sent, setSent] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [getCount, setGetCount] = useState(0);
  const [emptyTap, setEmptyTap] = useState(false);
  const orientation: Orientation = useMediaQuery('(max-width: 639px)') ? 'tall' : 'wide';

  const count = engine.objectCount(state);
  const step: S3Step = state.retrievedOnce ? 'done' : count >= GOAL_OBJECTS ? 'retrieve' : 'upload';

  const model = useMemo(() => withoutFileTray(layoutS3(state, files, step, orientation)), [state, files, step, orientation]);
  const skins = useMemo(() => createS3Skins(C.ui, { orientation, objects: state.objects }), [C.ui, orientation, state.objects]);

  const place = (fileId: string, slotId: string) => {
    setSelected(null);
    setEmptyTap(false);
    const file = files.find((f) => f.id === fileId);
    if (slotId !== BUCKET_SLOT || !file || sent.includes(fileId)) return;
    setState((s) => engine.putObject(s, file));
    setSent((ids) => [...ids, fileId]);
  };

  const selectFile = (fileId: string | null) => {
    setSelected(fileId);
    setEmptyTap(false);
  };

  const retrieve = (key: string) => {
    setState((s) => engine.getObject(s, key));
    setGetCount((n) => n + 1);
  };

  const paletteItems: PaletteItem[] = files.filter((f, i) => {
    const earlier = files.slice(0, i).filter((g) => g.key === f.key);
    return !sent.includes(f.id) && earlier.every((g) => sent.includes(g.id));
  }).map((f) => ({ kind: f.id, label: C.ui.fileName[lens][f.id] }));

  const ticketsLocked = step === 'upload';
  const objects = Object.values(state.objects);
  const mono = lens === 'tech' ? 'font-mono' : '';
  const accentBorder = lens === 'tech' ? 'border-tech/40' : 'border-nontech/40';
  const accentBg = lens === 'tech' ? 'bg-tech' : 'bg-nontech';
  const retrieval = state.lastGet?.found ? { key: state.lastGet.key, count: getCount } : null;

  const progress = chapterProgress('s3', step, C.goals[lens]);

  const play = (
    <ChapterFrame
      slug="s3"
      progress={progress}
      hook={C.hook[lens]}
      lens={lens}
      onLensChange={setLens}
      stepText={C.steps[lens][step]}
      hint={emptyTap ? C.ui.pickFileFirst[lens] : step === 'upload' && count === 1 ? C.hints[lens].upload : null}
      success={step === 'done' ? C.success[lens] : null}
    >
      {paletteItems.length > 0 && (
        <div className="flex min-w-0 flex-col gap-2">
          <span className="text-sm text-muted">{C.ui.trayLabel[lens]}</span>
          <Palette items={paletteItems} lens={lens} selected={selected} onSelect={selectFile} onDrop={place} />
        </div>
      )}

      <div
        data-testid="s3-scene"
        data-objects={count}
        className="stage mx-auto w-full max-w-sm sm:max-w-xl"
      >
        <Scene
          model={model}
          lens={lens}
          skins={skins}
          slotLabels={{}}
          viewBox={SCENE_VIEWBOX[orientation]}
          onBackgroundActivate={() => setSelected(null)}
        />
        <BucketOverlay
          model={model}
          lens={lens}
          viewBox={SCENE_VIEWBOX[orientation]}
          selected={selected !== null}
          onActivate={() => (selected ? place(selected, BUCKET_SLOT) : setEmptyTap(paletteItems.length > 0))}
          retrieval={retrieval}
        />
      </div>

      {retrieval && (
        <p aria-live="polite" className={`rounded-2xl bg-glow/10 px-4 py-2 text-sm text-glow ${mono}`}>
          {C.ui.retrieved[lens](displayName(C.ui, lens, state, retrieval.key))}
        </p>
      )}

      <section className="flex min-w-0 flex-col gap-2">
        <h3 className="text-sm text-muted">{C.ui.ticketsLabel[lens]}</h3>
        {objects.length === 0 ? (
          <p className="text-sm text-muted">{C.ui.noTickets[lens]}</p>
        ) : (
          <ul className="grid min-w-0 gap-2 sm:grid-cols-2">
            {objects.map((o) => {
              const name = displayName(C.ui, lens, state, o.key);
              return (
                <li
                  key={o.key}
                  data-testid="s3-ticket"
                  className={`flex min-w-0 flex-col gap-1 rounded-2xl border-2 border-dashed bg-surface px-3 py-2 text-xs ${accentBorder}`}
                >
                  <span className="flex min-w-0 items-start justify-between gap-2">
                    <span className="min-w-0 break-words text-sm font-semibold text-text">{name}</span>
                    <button
                      type="button"
                      disabled={ticketsLocked}
                      aria-label={C.ui.retrieve[lens](name)}
                      onClick={() => retrieve(o.key)}
                      className={`shrink-0 rounded-xl px-3 py-1 text-xs font-semibold text-bg motion-safe:transition-opacity disabled:cursor-not-allowed disabled:opacity-35 ${accentBg}`}
                    >
                      {C.ui.retrieveButton[lens]}
                    </button>
                  </span>
                  <span className="min-w-0 break-all text-muted">
                    {C.ui.keyLabel[lens]}: <span className="font-mono text-text">{o.key}</span>
                  </span>
                  <span className="min-w-0 break-all text-muted">
                    {C.ui.urlLabel[lens]}: <span className="font-mono text-text">{engine.objectUrl(o.key)}</span>
                  </span>
                  {o.version > 1 && (
                    <span className="self-start rounded-full bg-warn/15 px-2 py-0.5 font-semibold text-warn">
                      {C.ui.overwritten[lens](o.version)}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {objects.length > 0 && (
          <p className="text-xs text-muted">
            {ticketsLocked && <span className="block text-warn">{C.ui.lockedTickets[lens]}</span>}
            {C.ui.privateNote[lens]}
          </p>
        )}
      </section>
    </ChapterFrame>
  );

  return (
    <ChapterShell
      slug="s3"
      lens={lens}
      play={play}
      explanation={C.explanation[lens]}
      quiz={<ChapterAfter slug="s3" lens={lens} quiz={C.quiz} sources={C.sources} />}
      quizCount={C.quiz.length}
      progress={progress}
      showAfterPlay={step === 'done'}
    />
  );
}
