const ART_CLASS = "block h-[70px] w-full";

export function NontechDoorArt() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true" className={ART_CLASS}>
      <path d="M20 30 L60 10 L100 30Z" fill="var(--glow)" />
      <rect x="26" y="30" width="68" height="34" rx="8" fill="none" stroke="var(--glow)" strokeWidth="2.5" />
      <circle cx="48" cy="47" r="5" fill="var(--glow)" />
      <circle cx="72" cy="47" r="5" fill="var(--glow)" opacity=".5" />
    </svg>
  );
}

export function TechDoorArt() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true" className={ART_CLASS}>
      <g fill="none" stroke="var(--accent-2)" strokeWidth="2.5">
        <rect x="8" y="24" width="34" height="22" rx="5" />
        <rect x="74" y="6" width="38" height="18" rx="5" />
        <rect x="74" y="28" width="38" height="18" rx="5" />
        <rect x="74" y="50" width="38" height="16" rx="5" />
      </g>
      <path
        d="M42 35 C58 35 58 15 74 15 M42 35 L74 37 M42 35 C58 35 58 58 74 58"
        fill="none"
        stroke="var(--accent-2)"
        strokeWidth="1.5"
        opacity=".7"
      />
    </svg>
  );
}
