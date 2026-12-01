import { LandingView } from "@/views/LandingView";
import { routeMetadata } from "@/views/routes";

export const metadata = routeMetadata("en", { view: "landing" });

export default function LandingPage() {
  return <LandingView />;
}
