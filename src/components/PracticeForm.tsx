"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import type { DbLocation, DbSensei, PracticeType, RecurrenceType } from "@/types/database";
import type { PracticeFormInput } from "@/app/admin/practices/actions";

function toLocalInputValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function PracticeForm({
  locations,
  senseis,
  initial,
  isEdit,
  isRecurringInstance,
  onSubmit,
}: {
  locations: DbLocation[];
  senseis: DbSensei[];
  initial?: {
    title: string;
    type: PracticeType;
    start_time: string;
    end_time: string;
    location_id: string | null;
    capacity: number | null;
    description: string | null;
    senseiIds: string[];
    recurrence: RecurrenceType;
  };
  isEdit?: boolean;
  isRecurringInstance?: boolean;
  onSubmit: (input: PracticeFormInput, scope: "single" | "series") => Promise<void>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [type, setType] = useState<PracticeType>(initial?.type ?? "adults");
  const [start, setStart] = useState(
    initial ? toLocalInputValue(initial.start_time) : ""
  );
  const [end, setEnd] = useState(initial ? toLocalInputValue(initial.end_time) : "");
  const [locationId, setLocationId] = useState(initial?.location_id ?? "");
  const [capacity, setCapacity] = useState(initial?.capacity?.toString() ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [senseiIds, setSenseiIds] = useState<string[]>(initial?.senseiIds ?? []);
  const [recurrence, setRecurrence] = useState<RecurrenceType>(
    initial?.recurrence ?? "none"
  );
  const [scope, setScope] = useState<"single" | "series">("single");
  const [error, setError] = useState<string | null>(null);

  function toggleSensei(id: string) {
    setSenseiIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const input: PracticeFormInput = {
      title,
      type,
      start_time: new Date(start).toISOString(),
      end_time: new Date(end).toISOString(),
      location_id: locationId || null,
      capacity: capacity ? Number(capacity) : null,
      description: description || null,
      senseiIds,
      recurrence,
    };

    startTransition(async () => {
      try {
        await onSubmit(input, scope);
        router.push("/admin/practices");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">Title</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as PracticeType)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        >
          <option value="kids">Kids</option>
          <option value="adults">Adults</option>
          <option value="special">Special Event</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-charcoal/80 mb-1">Start</label>
          <input
            required
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-charcoal/80 mb-1">End</label>
          <input
            required
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">Location</label>
        <select
          value={locationId}
          onChange={(e) => setLocationId(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        >
          <option value="">No location</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Senseis
        </label>
        <div className="flex flex-wrap gap-2">
          {senseis.map((s) => (
            <button
              type="button"
              key={s.id}
              onClick={() => toggleSensei(s.id)}
              className={`tap-target rounded-full px-3 py-1.5 text-sm border ${
                senseiIds.includes(s.id)
                  ? "bg-navy text-white border-navy"
                  : "bg-white text-charcoal/70 border-charcoal/15"
              }`}
            >
              {s.name}
            </button>
          ))}
          {senseis.length === 0 && (
            <p className="text-sm text-charcoal/50">No senseis added yet.</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Capacity (optional)
        </label>
        <input
          type="number"
          min={1}
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Description / notes
        </label>
        <textarea
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      {!isEdit && (
        <div className="flex items-center gap-2">
          <input
            id="weekly"
            type="checkbox"
            checked={recurrence === "weekly"}
            onChange={(e) => setRecurrence(e.target.checked ? "weekly" : "none")}
            className="h-5 w-5"
          />
          <label htmlFor="weekly" className="text-sm text-charcoal/80">
            Repeats weekly (auto-generates 8 weeks ahead, rolling)
          </label>
        </div>
      )}

      {isEdit && isRecurringInstance && (
        <div>
          <label className="block text-sm font-medium text-charcoal/80 mb-1">
            Apply changes to
          </label>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as "single" | "series")}
            className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          >
            <option value="single">This practice only</option>
            <option value="series">This and all future practices in the series</option>
          </select>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving..." : isEdit ? "Save changes" : "Create practice"}
      </Button>
    </form>
  );
}
