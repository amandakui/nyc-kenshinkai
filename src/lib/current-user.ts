import { createClient } from "@/lib/supabase/server";
import type { DbUser } from "@/types/database";

export async function getCurrentUser(): Promise<{
  authUserId: string | null;
  profile: DbUser | null;
}> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { authUserId: null, profile: null };

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  return { authUserId: user.id, profile: (profile as DbUser) ?? null };
}
