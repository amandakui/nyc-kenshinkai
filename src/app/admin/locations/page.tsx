import { createClient } from "@/lib/supabase/server";
import { createLocation, deleteLocation } from "./actions";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";

export const dynamic = "force-dynamic";

export default async function LocationsPage() {
  const supabase = await createClient();
  const { data: locations } = await supabase
    .from("locations")
    .select("*")
    .order("name");

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <h2 className="text-base font-semibold text-charcoal mb-3">Add a location</h2>
        <form action={createLocation} className="grid gap-3 sm:grid-cols-3">
          <input
            name="name"
            required
            placeholder="Name"
            className="tap-target rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
          <input
            name="address"
            placeholder="Address"
            className="tap-target rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
          <input
            name="notes"
            placeholder="Notes"
            className="tap-target rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
          />
          <Button type="submit" className="sm:col-span-3">Add location</Button>
        </form>
      </Card>

      <div className="space-y-2">
        {(locations ?? []).map((loc) => (
          <Card key={loc.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-charcoal">{loc.name}</p>
              {loc.address && <p className="text-sm text-charcoal/60">{loc.address}</p>}
            </div>
            <form action={async () => { "use server"; await deleteLocation(loc.id); }}>
              <Button type="submit" variant="danger" className="px-3 py-2 text-xs">
                Remove
              </Button>
            </form>
          </Card>
        ))}
        {(locations ?? []).length === 0 && (
          <p className="text-sm text-charcoal/50">No locations yet.</p>
        )}
      </div>
    </div>
  );
}
