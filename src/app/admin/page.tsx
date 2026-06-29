import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [{ count: memberCount }, { data: upcoming }, { data: attendanceRows }] =
    await Promise.all([
      supabase.from("users").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase
        .from("practices")
        .select("*, attendance(id)")
        .eq("status", "scheduled")
        .gte("start_time", new Date().toISOString())
        .order("start_time", { ascending: true })
        .limit(5),
      supabase.from("attendance").select("id, practice:practices(status)"),
    ]);

  const totalConfirmations = (attendanceRows ?? []).length;
  const avgAttendance =
    upcoming && upcoming.length > 0
      ? (
          upcoming.reduce((sum, p: any) => sum + (p.attendance?.length ?? 0), 0) /
          upcoming.length
        ).toFixed(1)
      : "0";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-sm text-charcoal/60">Active members</p>
          <p className="text-3xl font-bold text-navy">{memberCount ?? 0}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-charcoal/60">Upcoming practices</p>
          <p className="text-3xl font-bold text-navy">{upcoming?.length ?? 0}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-charcoal/60">Avg. confirmed / practice</p>
          <p className="text-3xl font-bold text-navy">{avgAttendance}</p>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="text-base font-semibold text-charcoal mb-3">
          Next 5 practices
        </h2>
        <div className="space-y-2">
          {(upcoming ?? []).map((p: any) => (
            <div key={p.id} className="flex justify-between text-sm border-b border-charcoal/5 pb-2">
              <span className="text-charcoal">{p.title}</span>
              <span className="text-charcoal/60">
                {format(new Date(p.start_time), "MMM d, h:mm a")} ·{" "}
                {p.attendance?.length ?? 0} confirmed
              </span>
            </div>
          ))}
          {(upcoming ?? []).length === 0 && (
            <p className="text-sm text-charcoal/50">No upcoming practices.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
