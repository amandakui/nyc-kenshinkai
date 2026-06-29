"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/Button";
import { confirmAttendance, cancelAttendance } from "@/app/practice/[id]/actions";

export function AttendanceButton({
  practiceId,
  initiallyConfirmed,
  disabled,
}: {
  practiceId: string;
  initiallyConfirmed: boolean;
  disabled?: boolean;
}) {
  const [confirmed, setConfirmed] = useState(initiallyConfirmed);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !confirmed;
    setConfirmed(next);
    startTransition(async () => {
      try {
        if (next) {
          await confirmAttendance(practiceId);
        } else {
          await cancelAttendance(practiceId);
        }
      } catch {
        setConfirmed(!next);
      }
    });
  }

  if (disabled) return null;

  return (
    <Button
      onClick={toggle}
      disabled={pending}
      variant={confirmed ? "danger" : "primary"}
      className="w-full text-base"
    >
      {pending
        ? "Saving..."
        : confirmed
        ? "Cancel Attendance"
        : "Confirm Attendance"}
    </Button>
  );
}
