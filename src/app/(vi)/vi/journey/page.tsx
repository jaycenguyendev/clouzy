import { JourneyView } from "@/views/JourneyView";
import { routeMetadata } from "@/views/routes";

export const metadata = routeMetadata("vi", { view: "journey" });

export default function JourneyPage() {
  return <JourneyView />;
}
