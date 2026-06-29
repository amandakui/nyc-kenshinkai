"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, dateFnsLocalizer, type View } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";
import type { PracticeWithRelations } from "@/types/database";
import { PracticeCard } from "@/components/PracticeCard";
import { calendarEventColors } from "@/lib/practice-helpers";
import { CalendarDays, List } from "lucide-react";

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

export function ScheduleView({
  practices,
}: {
  practices: PracticeWithRelations[];
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"calendar" | "list">("list");
  const [view, setView] = useState<View>("month");

  const events = useMemo(
    () =>
      practices.map((p) => ({
        id: p.id,
        title: p.title,
        start: new Date(p.start_time),
        end: new Date(p.end_time),
        type: p.type,
        status: p.status,
      })),
    [practices]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-charcoal">Practice Schedule</h1>
        <div className="flex rounded-xl bg-charcoal/5 p-1">
          <button
            onClick={() => setMode("list")}
            className={`tap-target flex items-center gap-1.5 rounded-lg px-3 text-sm font-medium ${
              mode === "list" ? "bg-white shadow text-navy" : "text-charcoal/60"
            }`}
          >
            <List size={16} /> List
          </button>
          <button
            onClick={() => setMode("calendar")}
            className={`tap-target flex items-center gap-1.5 rounded-lg px-3 text-sm font-medium ${
              mode === "calendar" ? "bg-white shadow text-navy" : "text-charcoal/60"
            }`}
          >
            <CalendarDays size={16} /> Calendar
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-5 text-xs">
        <Legend color="#f59e0b" label="Kids" />
        <Legend color="#1d2675" label="Adults" />
        <Legend color="#e11d48" label="Special Events" />
      </div>

      {mode === "list" ? (
        practices.length === 0 ? (
          <p className="text-charcoal/50 text-sm">No upcoming practices scheduled.</p>
        ) : (
          <div className="space-y-3">
            {practices.map((p) => (
              <PracticeCard key={p.id} practice={p} />
            ))}
          </div>
        )
      ) : (
        <div className="rounded-2xl bg-white border border-charcoal/10 shadow-sm p-2 sm:p-4">
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            view={view}
            onView={setView}
            views={["month", "week", "day"]}
            style={{ height: 600 }}
            onSelectEvent={(event) => router.push(`/practice/${event.id}`)}
            eventPropGetter={(event) => ({
              style: {
                backgroundColor: calendarEventColors[event.type as keyof typeof calendarEventColors],
                opacity: event.status === "cancelled" ? 0.4 : 1,
                borderRadius: "6px",
              },
            })}
          />
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-charcoal/60">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
