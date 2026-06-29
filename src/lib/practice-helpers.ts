import type { PracticeType } from "@/types/database";

export const practiceTypeLabels: Record<PracticeType, string> = {
  kids: "Kids Practice",
  adults: "Adult Practice",
  special: "Special Event",
};

export const practiceTypeColors: Record<
  PracticeType,
  { bg: string; text: string; dot: string }
> = {
  kids: { bg: "bg-amber-100", text: "text-amber-900", dot: "bg-amber-500" },
  adults: { bg: "bg-indigo-100", text: "text-indigo-900", dot: "bg-navy" },
  special: { bg: "bg-rose-100", text: "text-rose-900", dot: "bg-rose-500" },
};

export const calendarEventColors: Record<PracticeType, string> = {
  kids: "#f59e0b",
  adults: "#1d2675",
  special: "#e11d48",
};
