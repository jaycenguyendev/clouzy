import { TIME_SCALE } from "@/lib/simClock";

export function SpeedBadge() {
  return (
    <span className="inline-block rounded-full border border-line bg-surface px-2 py-0.5 text-xs tabular-nums">
      {`⏩ ×${TIME_SCALE}`}
    </span>
  );
}
