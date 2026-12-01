import { routeMetadata } from "@/views/routes";
import { SummaryView } from "@/views/SummaryView";

export const metadata = routeMetadata("en", { view: "summary" });

export default function SummaryPage() {
  return <SummaryView />;
}
