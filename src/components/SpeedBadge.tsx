import { TIME_SCALE } from "@/sim/scaling/constants";

export function SpeedBadge() {
  return (
    <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-xs tabular-nums">
      {`⏩ ×${TIME_SCALE}`}
    </span>
  );
}
