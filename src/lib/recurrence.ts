import { addWeeks } from "date-fns";

export const ROLLING_WEEKS_AHEAD = 8;

export function generateWeeklyOccurrences(
  startTime: Date,
  endTime: Date,
  weeksAhead: number = ROLLING_WEEKS_AHEAD
): { start: Date; end: Date }[] {
  const durationMs = endTime.getTime() - startTime.getTime();
  const occurrences: { start: Date; end: Date }[] = [];

  for (let i = 1; i <= weeksAhead; i++) {
    const start = addWeeks(startTime, i);
    occurrences.push({ start, end: new Date(start.getTime() + durationMs) });
  }

  return occurrences;
}
