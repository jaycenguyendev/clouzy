import { JourneyView } from "@/views/JourneyView";
import { routeMetadata } from "@/views/routes";

export const metadata = routeMetadata("en", { view: "journey" });

export default function JourneyPage() {
  return <JourneyView />;
}
