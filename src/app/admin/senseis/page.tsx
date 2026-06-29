import { createClient } from "@/lib/supabase/server";
import { createSensei, deleteSensei } from "./actions";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

export const dynamic = "force-dynamic";

export default async function SenseisPage() {
  const supabase = await createClient();
  const { data: senseis } = await supabase.from("senseis").select("*").order("name");

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h2 className="text-base font-semibold text-charcoal mb-3">Add a sensei</h2>
        <form action={createSensei} className="grid gap-3 sm:grid-cols-3">
          <input
            name="name"
            required
            placeholder="Name"
            className="tap-target rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
          <input
            name="rank"
            placeholder="Rank (e.g. 5-dan)"
            className="tap-target rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
          <input
            name="notes"
            placeholder="Notes"
            className="tap-target rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
          <Button type="submit" className="sm:col-span-3">Add sensei</Button>
        </form>
      </Card>

      <div className="space-y-2">
        {(senseis ?? []).map((s) => (
          <Card key={s.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-charcoal">{s.name}</p>
              {s.rank && <p className="text-sm text-charcoal/60">{s.rank}</p>}
            </div>
            <form action={async () => { "use server"; await deleteSensei(s.id); }}>
              <Button type="submit" variant="danger" className="px-3 py-2 text-xs">
                Remove
              </Button>
            </form>
          </Card>
        ))}
        {(senseis ?? []).length === 0 && (
          <p className="text-sm text-charcoal/50">No senseis yet.</p>
        )}
      </div>
    </div>
  );
}
