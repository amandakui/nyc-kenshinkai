import { NextRequest } from "next/server";
import { addWeeks } from "date-fns";
import { createAdminClient } from "@/lib/supabase/admin";
import { ROLLING_WEEKS_AHEAD } from "@/lib/recurrence";

export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const admin = createAdminClient();

  const { data: parents } = await admin
    .from("practices")
    .select("*, practice_senseis(sensei_id)")
    .eq("recurrence", "weekly")
    .is("recurrence_parent_id", null);

  const horizon = addWeeks(new Date(), ROLLING_WEEKS_AHEAD);
  let createdCount = 0;

  for (const parent of parents ?? []) {
    const { data: children } = await admin
      .from("practices")
      .select("start_time, end_time")
      .eq("recurrence_parent_id", parent.id)
      .order("start_time", { ascending: false })
      .limit(1);

    const lastOccurrence = children?.[0]
      ? { start: new Date(children[0].start_time), end: new Date(children[0].end_time) }
      : { start: new Date(parent.start_time), end: new Date(parent.end_time) };

    const durationMs = lastOccurrence.end.getTime() - lastOccurrence.start.getTime();
    const senseiIds = (parent.practice_senseis ?? []).map((ps: any) => ps.sensei_id);

    let cursor = lastOccurrence.start;
    const newRows: { start: Date; end: Date }[] = [];

    while (addWeeks(cursor, 1) <= horizon) {
      cursor = addWeeks(cursor, 1);
      newRows.push({ start: cursor, end: new Date(cursor.getTime() + durationMs) });
    }

    if (newRows.length === 0) continue;

    const { data: inserted, error } = await admin
      .from("practices")
      .insert(
        newRows.map((r) => ({
          title: parent.title,
          type: parent.type,
          start_time: r.start.toISOString(),
          end_time: r.end.toISOString(),
          location_id: parent.location_id,
          capacity: parent.capacity,
          description: parent.description,
          recurrence: "weekly" as const,
          recurrence_parent_id: parent.id,
          created_by: parent.created_by,
        }))
      )
      .select();

    if (error || !inserted) continue;

    if (senseiIds.length > 0) {
      await admin.from("practice_senseis").insert(
        inserted.flatMap((c) => senseiIds.map((sensei_id: string) => ({ practice_id: c.id, sensei_id })))
      );
    }

    createdCount += inserted.length;
  }

  return Response.json({ seriesProcessed: parents?.length ?? 0, occurrencesCreated: createdCount });
}
