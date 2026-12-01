import { LanguageSwitch } from '@/components/LanguageSwitch';
import { TrackPicker } from '@/components/TrackPicker';

export function LandingView() {
  return (
    <div className="relative">
      <div className="absolute right-4 top-4 z-10">
        <LanguageSwitch />
      </div>
      <TrackPicker />
    </div>
  );
}
