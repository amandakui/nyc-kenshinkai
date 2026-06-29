"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateNotificationPrefs(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const notify_email = formData.get("notify_email") === "on";
  const notify_sms = formData.get("notify_sms") === "on";
  const phone = String(formData.get("phone") ?? "").trim() || null;

  const { error } = await supabase
    .from("users")
    .update({ notify_email, notify_sms, phone })
    .eq("id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/profile");
}
