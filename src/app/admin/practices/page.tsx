import Link from "next/link";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { practiceTypeLabels } from "@/lib/practice-helpers";
import { cancelPractice, duplicatePractice } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminPracticesPage() {
  const supabase = await createClient();
  const { data: practices } = await supabase
    .from("practices")
    .select("*, location:locations(name)")
    .order("start_time", { ascending: true });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link href="/admin/practices/new">
          <Button>+ New practice</Button>
        </Link>
      </div>

      <div className="space-y-2">
        {(practices ?? []).map((p) => (
          <Card key={p.id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="font-medium text-charcoal">
                {p.title}{" "}
                <span className="text-xs text-charcoal/50">
                  ({practiceTypeLabels[p.type as keyof typeof practiceTypeLabels]})
                </span>
                {p.status === "cancelled" && (
                  <span className="text-xs font-bold text-red-600 uppercase"> · Cancelled</span>
                )}
                {p.recurrence === "weekly" && (
                  <span className="text-xs text-navy"> · Weekly</span>
                )}
              </p>
              <p className="text-sm text-charcoal/60">
                {format(new Date(p.start_time), "EEE, MMM d, yyyy · h:mm a")}
                {p.location?.name ? ` — ${p.location.name}` : ""}
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <a
                href={`/api/admin/practices/${p.id}/attendees.csv`}
                className="tap-target inline-flex items-center rounded-xl border border-navy/20 bg-white px-3 py-2 text-xs font-semibold text-navy"
              >
                Export CSV
              </a>
              <Link
                href={`/admin/practices/${p.id}/edit`}
                className="tap-target inline-flex items-center rounded-xl border border-navy/20 bg-white px-3 py-2 text-xs font-semibold text-navy"
              >
                Edit
              </Link>
              <form action={async () => { "use server"; await duplicatePractice(p.id); }}>
                <Button variant="secondary" className="px-3 py-2 text-xs">Duplicate</Button>
              </form>
              {p.status !== "cancelled" && (
                <form action={async () => { "use server"; await cancelPractice(p.id, "single"); }}>
                  <Button variant="danger" className="px-3 py-2 text-xs">Cancel</Button>
                </form>
              )}
            </div>
          </Card>
        ))}
        {(practices ?? []).length === 0 && (
          <p className="text-sm text-charcoal/50">No practices yet.</p>
        )}
      </div>
    </div>
  );
}
