"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createSensei(formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  const rank = String(formData.get("rank") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  if (!name) throw new Error("Name is required");

  const { error } = await supabase.from("senseis").insert({ name, rank, notes });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/senseis");
}

export async function deleteSensei(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("senseis").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/senseis");
}
