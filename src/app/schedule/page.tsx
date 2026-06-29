import { getUpcomingPractices } from "@/lib/practices";
import { ScheduleView } from "@/components/ScheduleView";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const practices = await getUpcomingPractices();
  return <ScheduleView practices={practices} />;
}
