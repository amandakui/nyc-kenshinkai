"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { firstNameLastInitial } from "@/lib/utils";

export function AttendeeList({
  attendees,
}: {
  attendees: { user: { id: string; name: string } }[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-charcoal/10">
      <button
        onClick={() => setOpen((o) => !o)}
        className="tap-target w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-charcoal"
      >
        <span>Confirmed attendees ({attendees.length})</span>
        <ChevronDown
          size={18}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="px-4 pb-3 border-t border-charcoal/10">
          {attendees.length === 0 ? (
            <p className="text-sm text-charcoal/50 py-2">No one yet — be the first!</p>
          ) : (
            <ul className="divide-y divide-charcoal/5">
              {attendees.map(({ user }) => (
                <li key={user.id} className="py-2 text-sm text-charcoal/80">
                  {firstNameLastInitial(user.name)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
