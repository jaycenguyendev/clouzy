import { useContent } from '@/lib/LocaleProvider';
import type { Lens } from '@/lib/types';

const HOME = 'ap-southeast-1';

// Equirectangular positions on a 360x180 canvas (x = lon + 180, y = 90 - lat).
const POSITION: Record<string, { x: number; y: number }> = {
  'ap-southeast-1': { x: 284, y: 89 },
  'ap-northeast-1': { x: 320, y: 54 },
  'eu-central-1': { x: 189, y: 40 },
  'us-east-1': { x: 103, y: 51 },
};

const LAND = [
  'M30 30 C55 14 120 16 140 34 C132 56 118 70 100 78 C84 86 70 70 58 60 C42 52 26 46 30 30 Z',
  'M104 90 C122 88 132 100 128 120 C124 140 114 158 106 160 C100 140 94 112 104 90 Z',
  'M172 28 C190 18 214 22 214 36 C206 48 186 52 174 46 C166 40 166 34 172 28 Z',
  'M176 62 C198 56 222 62 222 84 C220 108 206 128 196 132 C186 116 174 96 176 62 Z',
  'M216 24 C256 12 318 16 346 32 C342 52 322 66 296 72 C272 84 250 72 232 60 C220 50 212 38 216 24 Z',
  'M296 116 C312 108 334 112 336 126 C330 138 310 140 298 134 C292 128 292 122 296 116 Z',
];

export function RegionMap({ lens }: { lens: Lens }) {
  const MAP = useContent().az.ui.regionMap;
  const accent = lens === 'tech' ? 'fill-tech' : 'fill-nontech';
  const mono = lens === 'tech' ? 'font-mono' : '';
  return (
    <figure data-testid="region-map" className="flex flex-col gap-3 rounded-3xl border border-white/5 bg-surface p-4">
      <figcaption className="font-semibold">{MAP.title[lens]}</figcaption>
      <svg viewBox="0 0 360 180" className="mx-auto block h-auto w-full max-w-md" aria-hidden>
        {LAND.map((d) => (
          <path key={d} d={d} className="fill-surface-2" />
        ))}
        {MAP.regions.map((r, i) => {
          const { x, y } = POSITION[r.code];
          const home = r.code === HOME;
          return (
            <g key={r.code} transform={`translate(${x},${y})`}>
              {home && <circle r={11} className={accent} opacity={0.25} />}
              <circle r={home ? 6 : 5} className={home ? 'fill-glow' : accent} />
              <text y={-10} textAnchor="middle" fontSize={10} className="fill-text font-semibold" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className={`grid gap-1 text-sm sm:grid-cols-2 ${mono}`}>
        {MAP.regions.map((r, i) => (
          <li key={r.code} className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className="text-muted">{i + 1}.</span>
            <span>{r.name[lens]}</span>
            {lens === 'tech' && <span className="text-muted">{r.code}</span>}
            {r.code === HOME && <span className="text-glow">· {MAP.here[lens]}</span>}
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted">{MAP.note[lens]}</p>
    </figure>
  );
}
