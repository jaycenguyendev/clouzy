export function NontechDoorArt() {
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true" className="mb-4 block h-[120px] w-full sm:absolute sm:inset-x-6 sm:top-6 sm:mb-0 sm:h-[210px] sm:w-[calc(100%-3rem)]">
      <rect x="40" y="70" width="160" height="110" rx="18" fill="#2a1f17" stroke="#ffb454" strokeWidth="3" />
      <path d="M28 76 L120 22 L212 76 Z" fill="#ffb454" />
      <rect x="66" y="104" width="108" height="40" rx="8" fill="#3b2a1f" />
      <circle cx="94" cy="124" r="9" fill="#ffb454" />
      <circle cx="146" cy="124" r="9" fill="#ffb454" opacity=".6" />
      <path d="M120 150 c-14 0 -22 10 -22 22 h44 c0 -12 -8 -22 -22 -22z" fill="#ffd9a0" />
    </svg>
  );
}

export function TechDoorArt() {
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true" className="mb-4 block h-[120px] w-full sm:absolute sm:inset-x-6 sm:top-6 sm:mb-0 sm:h-[210px] sm:w-[calc(100%-3rem)]">
      <rect x="30" y="40" width="70" height="44" rx="10" fill="none" stroke="#7aa2ff" strokeWidth="3" />
      <rect x="140" y="20" width="70" height="44" rx="10" fill="none" stroke="#7aa2ff" strokeWidth="3" />
      <rect x="140" y="80" width="70" height="44" rx="10" fill="none" stroke="#7aa2ff" strokeWidth="3" />
      <rect x="140" y="140" width="70" height="44" rx="10" fill="none" stroke="#5eead4" strokeWidth="3" />
      <path
        d="M100 62 C 120 62 120 42 140 42 M100 62 C 120 62 120 102 140 102 M100 62 C 120 62 120 162 140 162"
        stroke="#5eead4"
        strokeWidth="2"
        fill="none"
        opacity=".7"
      />
      <text x="65" y="67" textAnchor="middle" fill="#7aa2ff" fontSize="14" fontWeight="700">
        ALB
      </text>
    </svg>
  );
}
