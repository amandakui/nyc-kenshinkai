import { createClient } from "@/lib/supabase/server";
import type { PracticeWithRelations } from "@/types/database";

export async function getUpcomingPractices(): Promise<PracticeWithRelations[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("practices")
    .select(
      `*,
      location:locations(*),
      practice_senseis(sensei:senseis(*)),
      attendance(user:users(id,name))`
    )
    .order("start_time", { ascending: true });

  if (error || !data) return [];

  return data.map((p: any) => ({
    ...p,
    senseis: (p.practice_senseis ?? []).map((ps: any) => ps.sensei).filter(Boolean),
    attendance: p.attendance ?? [],
  }));
}

export async function getPracticeById(
  id: string
): Promise<PracticeWithRelations | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("practices")
    .select(
      `*,
      location:locations(*),
      practice_senseis(sensei:senseis(*)),
      attendance(user:users(id,name))`
    )
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return {
    ...data,
    senseis: (data.practice_senseis ?? []).map((ps: any) => ps.sensei).filter(Boolean),
    attendance: data.attendance ?? [],
  } as PracticeWithRelations;
}
