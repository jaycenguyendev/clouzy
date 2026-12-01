import { useId } from "react";

export function HeroArt({ className }: { className?: string }) {
  const id = useId();
  const crust = `${id}-crust`;
  const shine = `${id}-shine`;
  return (
    <svg viewBox="0 0 420 320" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={crust} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0bd6a" />
          <stop offset="1" stopColor="#a9642a" />
        </linearGradient>
        <radialGradient id={shine} cx=".4" cy=".25" r=".6">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="var(--text)" opacity=".9">
        <circle cx="150" cy="78" r="34" />
        <circle cx="196" cy="58" r="44" />
        <circle cx="248" cy="74" r="36" />
        <circle cx="284" cy="92" r="24" />
        <rect x="128" y="80" width="170" height="36" rx="18" />
      </g>
      <g fill="var(--accent-2)" opacity=".85">
        <rect x="166" y="70" width="22" height="14" rx="4" />
        <rect x="194" y="62" width="22" height="14" rx="4" />
        <rect x="222" y="70" width="22" height="14" rx="4" />
      </g>
      <path
        d="M30 210 C 50 150 150 128 232 132 C 316 136 392 168 400 206 C 392 246 306 262 214 260 C 120 258 40 252 30 210Z"
        fill={`url(#${crust})`}
      />
      <path d="M44 226 C 120 244 300 248 388 222 L 384 236 C 300 262 120 260 46 240Z" fill="var(--bread-filling)" />
      <path
        d="M60 232 C 140 250 290 252 370 230"
        stroke="var(--bread-herb)"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="14 10"
      />
      <g stroke="var(--bread-score)" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8">
        <path d="M110 170 C 130 150 150 148 170 160" />
        <path d="M180 160 C 200 142 222 140 242 152" />
        <path d="M252 156 C 272 140 294 140 314 154" />
      </g>
      <path
        d="M30 210 C 50 150 150 128 232 132 C 316 136 392 168 400 206 C 300 180 140 176 30 210Z"
        fill={`url(#${shine})`}
      />
    </svg>
  );
}
