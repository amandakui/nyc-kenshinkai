import Link from "next/link";
import { format } from "date-fns";
import type { PracticeWithRelations } from "@/types/database";
import { practiceTypeColors, practiceTypeLabels } from "@/lib/practice-helpers";

export function PracticeCard({ practice }: { practice: PracticeWithRelations }) {
  const colors = practiceTypeColors[practice.type];
  const attendeeCount = practice.attendance.length;
  const isCancelled = practice.status === "cancelled";

  return (
    <Link
      href={`/practice/${practice.id}`}
      className="block rounded-2xl bg-white border border-charcoal/10 shadow-sm p-4 hover:shadow-md transition-shadow active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
            {practiceTypeLabels[practice.type]}
          </span>
          <h3 className="mt-2 text-base font-semibold text-charcoal">
            {practice.title}
          </h3>
          <p className="text-sm text-charcoal/60 mt-0.5">
            {format(new Date(practice.start_time), "EEE, MMM d · h:mm a")} –{" "}
            {format(new Date(practice.end_time), "h:mm a")}
          </p>
          {practice.location && (
            <p className="text-sm text-charcoal/50">{practice.location.name}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          {isCancelled ? (
            <span className="text-xs font-bold text-red-600 uppercase">
              Cancelled
            </span>
          ) : (
            <span className="text-xs text-charcoal/50">
              {attendeeCount}
              {practice.capacity ? `/${practice.capacity}` : ""} attending
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
