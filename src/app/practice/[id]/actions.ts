"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function confirmAttendance(practiceId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("attendance")
    .insert({ practice_id: practiceId, user_id: user.id });

  if (error && error.code !== "23505") throw new Error(error.message);

  revalidatePath(`/practice/${practiceId}`);
  revalidatePath("/schedule");
}

export async function cancelAttendance(practiceId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("attendance")
    .delete()
    .eq("practice_id", practiceId)
    .eq("user_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/practice/${practiceId}`);
  revalidatePath("/schedule");
}
