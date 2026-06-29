"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { generateWeeklyOccurrences } from "@/lib/recurrence";
import { notifyPracticeEvent } from "@/lib/notifications/notify";

export interface PracticeFormInput {
  title: string;
  type: "kids" | "adults" | "special";
  start_time: string;
  end_time: string;
  location_id: string | null;
  capacity: number | null;
  description: string | null;
  senseiIds: string[];
  recurrence: "none" | "weekly";
}

async function getAdminUserId() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user.id;
}

export async function createPractice(input: PracticeFormInput) {
  const supabase = await createClient();
  const createdBy = await getAdminUserId();

  const { data: parent, error } = await supabase
    .from("practices")
    .insert({
      title: input.title,
      type: input.type,
      start_time: input.start_time,
      end_time: input.end_time,
      location_id: input.location_id,
      capacity: input.capacity,
      description: input.description,
      recurrence: input.recurrence,
      created_by: createdBy,
    })
    .select()
    .single();

  if (error || !parent) throw new Error(error?.message ?? "Failed to create practice");

  if (input.senseiIds.length > 0) {
    await supabase
      .from("practice_senseis")
      .insert(input.senseiIds.map((sensei_id) => ({ practice_id: parent.id, sensei_id })));
  }

  if (input.recurrence === "weekly") {
    const occurrences = generateWeeklyOccurrences(
      new Date(input.start_time),
      new Date(input.end_time)
    );

    const { data: children, error: childError } = await supabase
      .from("practices")
      .insert(
        occurrences.map((o) => ({
          title: input.title,
          type: input.type,
          start_time: o.start.toISOString(),
          end_time: o.end.toISOString(),
          location_id: input.location_id,
          capacity: input.capacity,
          description: input.description,
          recurrence: "weekly" as const,
          recurrence_parent_id: parent.id,
          created_by: createdBy,
        }))
      )
      .select();

    if (childError) throw new Error(childError.message);

    if (input.senseiIds.length > 0 && children) {
      await supabase.from("practice_senseis").insert(
        children.flatMap((c) =>
          input.senseiIds.map((sensei_id) => ({ practice_id: c.id, sensei_id }))
        )
      );
    }
  }

  await notifyPracticeEvent(parent.id, "created");

  revalidatePath("/admin/practices");
  revalidatePath("/schedule");
}

export async function updatePractice(
  id: string,
  input: PracticeFormInput,
  scope: "single" | "series"
) {
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("practices")
    .select("recurrence_parent_id")
    .eq("id", id)
    .single();

  const targetIds: string[] = [id];

  if (scope === "series") {
    const parentId = current?.recurrence_parent_id ?? id;
    const { data: siblings } = await supabase
      .from("practices")
      .select("id")
      .or(`id.eq.${parentId},recurrence_parent_id.eq.${parentId}`)
      .gte("start_time", new Date().toISOString());

    if (siblings) targetIds.push(...siblings.map((s) => s.id));
  }

  const uniqueIds = Array.from(new Set(targetIds));

  for (const practiceId of uniqueIds) {
    const { error } = await supabase
      .from("practices")
      .update({
        title: input.title,
        type: input.type,
        location_id: input.location_id,
        capacity: input.capacity,
        description: input.description,
        ...(practiceId === id
          ? { start_time: input.start_time, end_time: input.end_time }
          : {}),
      })
      .eq("id", practiceId);

    if (error) throw new Error(error.message);

    await supabase.from("practice_senseis").delete().eq("practice_id", practiceId);
    if (input.senseiIds.length > 0) {
      await supabase.from("practice_senseis").insert(
        input.senseiIds.map((sensei_id) => ({ practice_id: practiceId, sensei_id }))
      );
    }
  }

  await notifyPracticeEvent(id, "updated");

  revalidatePath("/admin/practices");
  revalidatePath("/schedule");
  revalidatePath(`/practice/${id}`);
}

export async function cancelPractice(id: string, scope: "single" | "series") {
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("practices")
    .select("recurrence_parent_id")
    .eq("id", id)
    .single();

  const targetIds: string[] = [id];

  if (scope === "series") {
    const parentId = current?.recurrence_parent_id ?? id;
    const { data: siblings } = await supabase
      .from("practices")
      .select("id")
      .or(`id.eq.${parentId},recurrence_parent_id.eq.${parentId}`)
      .gte("start_time", new Date().toISOString());

    if (siblings) targetIds.push(...siblings.map((s) => s.id));
  }

  const uniqueIds = Array.from(new Set(targetIds));

  const { error } = await supabase
    .from("practices")
    .update({ status: "cancelled" })
    .in("id", uniqueIds);

  if (error) throw new Error(error.message);

  for (const practiceId of uniqueIds) {
    await notifyPracticeEvent(practiceId, "cancelled");
  }

  revalidatePath("/admin/practices");
  revalidatePath("/schedule");
}

export async function duplicatePractice(id: string) {
  const supabase = await createClient();
  const createdBy = await getAdminUserId();

  const { data: original } = await supabase
    .from("practices")
    .select("*, practice_senseis(sensei_id)")
    .eq("id", id)
    .single();

  if (!original) throw new Error("Practice not found");

  const { data: copy, error } = await supabase
    .from("practices")
    .insert({
      title: `${original.title} (copy)`,
      type: original.type,
      start_time: original.start_time,
      end_time: original.end_time,
      location_id: original.location_id,
      capacity: original.capacity,
      description: original.description,
      recurrence: "none",
      created_by: createdBy,
    })
    .select()
    .single();

  if (error || !copy) throw new Error(error?.message ?? "Failed to duplicate");

  const senseiIds = (original.practice_senseis ?? []).map((ps: any) => ps.sensei_id);
  if (senseiIds.length > 0) {
    await supabase
      .from("practice_senseis")
      .insert(senseiIds.map((sensei_id: string) => ({ practice_id: copy.id, sensei_id })));
  }

  revalidatePath("/admin/practices");
  revalidatePath("/schedule");
}
