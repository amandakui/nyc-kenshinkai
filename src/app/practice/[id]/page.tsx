import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowLeft, MapPin, Users, Clock } from "lucide-react";
import { getPracticeById } from "@/lib/practices";
import { getCurrentUser } from "@/lib/current-user";
import { practiceTypeColors, practiceTypeLabels } from "@/lib/practice-helpers";
import { AttendeeList } from "@/components/AttendeeList";
import { AttendanceButton } from "@/components/AttendanceButton";

export const dynamic = "force-dynamic";

export default async function PracticeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const practice = await getPracticeById(id);
  if (!practice) notFound();

  const { profile } = await getCurrentUser();
  const colors = practiceTypeColors[practice.type];
  const isConfirmed = profile
    ? practice.attendance.some((a) => a.user.id === profile.id)
    : false;
  const isFull = !!practice.capacity && practice.attendance.length >= practice.capacity;
  const isCancelled = practice.status === "cancelled";

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link
        href="/schedule"
        className="inline-flex items-center gap-1.5 text-sm text-charcoal/60 mb-4 tap-target"
      >
        <ArrowLeft size={16} /> Back to schedule
      </Link>

      <div className="rounded-2xl bg-white border border-charcoal/10 shadow-sm p-5 space-y-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />
              {practiceTypeLabels[practice.type]}
            </span>
            {isCancelled && (
              <span className="text-xs font-bold text-red-600 uppercase">
                Cancelled
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-charcoal mt-2">
            {practice.title}
          </h1>
        </div>

        <div className="space-y-2 text-sm text-charcoal/70">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-navy" />
            {format(new Date(practice.start_time), "EEEE, MMMM d, yyyy")} ·{" "}
            {format(new Date(practice.start_time), "h:mm a")} –{" "}
            {format(new Date(practice.end_time), "h:mm a")}
          </div>
          {practice.location && (
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-navy" />
              {practice.location.name}
              {practice.location.address ? ` — ${practice.location.address}` : ""}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Users size={16} className="text-navy" />
            {practice.attendance.length}
            {practice.capacity ? ` / ${practice.capacity}` : ""} confirmed
            {isFull && !isConfirmed ? " · Full" : ""}
          </div>
        </div>

        {practice.senseis.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-charcoal mb-1">
              Senseis
            </h2>
            <p className="text-sm text-charcoal/70">
              {practice.senseis.map((s) => s.name).join(", ")}
            </p>
          </div>
        )}

        {practice.description && (
          <div>
            <h2 className="text-sm font-semibold text-charcoal mb-1">
              Details
            </h2>
            <p className="text-sm text-charcoal/70 whitespace-pre-wrap">
              {practice.description}
            </p>
          </div>
        )}

        <AttendeeList attendees={practice.attendance} />

        {!isCancelled && (
          profile ? (
            <AttendanceButton
              practiceId={practice.id}
              initiallyConfirmed={isConfirmed}
              disabled={isFull && !isConfirmed}
            />
          ) : (
            <Link
              href={`/login?redirect=/practice/${practice.id}`}
              className="block text-center tap-target w-full rounded-xl bg-navy text-white px-5 py-3 text-sm font-semibold"
            >
              Log in to confirm attendance
            </Link>
          )
        )}
        {!isCancelled && isFull && !isConfirmed && (
          <p className="text-center text-xs text-red-600">
            This practice is at capacity.
          </p>
        )}
      </div>
    </div>
  );
}
