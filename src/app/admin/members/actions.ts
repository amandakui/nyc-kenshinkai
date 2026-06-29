"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

async function assertAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") throw new Error("Not authorized");
}

export async function promoteToAdmin(userId: string) {
  await assertAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("users").update({ role: "admin" }).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/members");
}

export async function demoteToMember(userId: string) {
  await assertAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("users").update({ role: "member" }).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/members");
}

export async function deactivateMember(userId: string) {
  await assertAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("users").update({ is_active: false }).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/members");
}

export async function reactivateMember(userId: string) {
  await assertAdmin();
  const admin = createAdminClient();
  const { error } = await admin.from("users").update({ is_active: true }).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/members");
}

export async function removeMember(userId: string) {
  await assertAdmin();
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/members");
}
