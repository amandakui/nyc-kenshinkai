import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PracticeForm } from "@/components/PracticeForm";
import { updatePractice } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditPracticePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: practice }, { data: locations }, { data: senseis }] = await Promise.all([
    supabase
      .from("practices")
      .select("*, practice_senseis(sensei_id)")
      .eq("id", id)
      .single(),
    supabase.from("locations").select("*").order("name"),
    supabase.from("senseis").select("*").order("name"),
  ]);

  if (!practice) notFound();

  return (
    <div>
      <h2 className="text-lg font-semibold text-charcoal mb-4">Edit practice</h2>
      <PracticeForm
        isEdit
        isRecurringInstance={practice.recurrence === "weekly" || !!practice.recurrence_parent_id}
        locations={locations ?? []}
        senseis={senseis ?? []}
        initial={{
          title: practice.title,
          type: practice.type,
          start_time: practice.start_time,
          end_time: practice.end_time,
          location_id: practice.location_id,
          capacity: practice.capacity,
          description: practice.description,
          senseiIds: (practice.practice_senseis ?? []).map((ps: any) => ps.sensei_id),
          recurrence: practice.recurrence,
        }}
        onSubmit={async (input, scope) => {
          "use server";
          await updatePractice(id, input, scope);
        }}
      />
    </div>
  );
}
