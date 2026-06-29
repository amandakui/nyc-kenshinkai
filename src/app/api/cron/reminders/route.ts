import { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPracticeEvent } from "@/lib/notifications/notify";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Hobby plan crons run at most once/day, so this job only fires once daily.
  // Widen the catch window (vs. a tight ~24h band) so every practice happening
  // "tomorrow" gets a reminder regardless of small drift in when the cron fires.
  const admin = createAdminClient();
  const now = new Date();
  const windowStart = new Date(now.getTime() + 12 * 60 * 60 * 1000);
  const windowEnd = new Date(now.getTime() + 36 * 60 * 60 * 1000);

  const { data: practices } = await admin
    .from("practices")
    .select("id")
    .eq("status", "scheduled")
    .gte("start_time", windowStart.toISOString())
    .lte("start_time", windowEnd.toISOString());

  let notified = 0;

  for (const p of practices ?? []) {
    const { data: alreadySent } = await admin
      .from("notifications")
      .select("user_id")
      .eq("practice_id", p.id)
      .eq("event", "reminder_24h");

    const excludeUserIds = (alreadySent ?? []).map((n) => n.user_id);
    await notifyPracticeEvent(p.id, "reminder_24h", excludeUserIds);
    notified++;
  }

  return Response.json({ practicesProcessed: notified });
}
