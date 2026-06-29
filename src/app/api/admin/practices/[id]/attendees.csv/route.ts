import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

function escapeCsv(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") return new Response("Forbidden", { status: 403 });

  const { data: practice } = await supabase
    .from("practices")
    .select("title, start_time")
    .eq("id", id)
    .single();

  const { data: attendance } = await supabase
    .from("attendance")
    .select("confirmed_at, user:users(name, email, phone)")
    .eq("practice_id", id);

  const rows = [
    ["Name", "Email", "Phone", "Confirmed At"],
    ...(attendance ?? []).map((a: any) => [
      a.user?.name ?? "",
      a.user?.email ?? "",
      a.user?.phone ?? "",
      a.confirmed_at,
    ]),
  ];

  const csv = rows.map((r) => r.map((v) => escapeCsv(String(v))).join(",")).join("\n");
  const filename = `${(practice?.title ?? "practice").replace(/[^a-z0-9]/gi, "_")}_attendees.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
