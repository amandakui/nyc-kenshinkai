import { createClient } from "@/lib/supabase/server";
import { PracticeForm } from "@/components/PracticeForm";
import { createPractice } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewPracticePage() {
  const supabase = await createClient();
  const [{ data: locations }, { data: senseis }] = await Promise.all([
    supabase.from("locations").select("*").order("name"),
    supabase.from("senseis").select("*").order("name"),
  ]);

  return (
    <div>
      <h2 className="text-lg font-semibold text-charcoal mb-4">New practice</h2>
      <PracticeForm
        locations={locations ?? []}
        senseis={senseis ?? []}
        onSubmit={async (input) => {
          "use server";
          await createPractice(input);
        }}
      />
    </div>
  );
}
