import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/current-user";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import {
  promoteToAdmin,
  demoteToMember,
  deactivateMember,
  reactivateMember,
  removeMember,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const supabase = await createClient();
  const { profile: me } = await getCurrentUser();
  const { data: members } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-2">
      {(members ?? []).map((m) => (
        <Card key={m.id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <p className="font-medium text-charcoal">
              {m.name}{" "}
              {m.role === "admin" && (
                <span className="text-xs font-semibold text-navy">· Admin</span>
              )}
              {!m.is_active && (
                <span className="text-xs font-semibold text-red-600"> · Deactivated</span>
              )}
            </p>
            <p className="text-sm text-charcoal/60">{m.email}</p>
            {m.phone && <p className="text-xs text-charcoal/40">{m.phone}</p>}
          </div>
          <div className="flex gap-2 flex-wrap">
            {m.id !== me?.id && (
              <>
                {m.role === "admin" ? (
                  <form action={async () => { "use server"; await demoteToMember(m.id); }}>
                    <Button variant="secondary" className="px-3 py-2 text-xs">Demote</Button>
                  </form>
                ) : (
                  <form action={async () => { "use server"; await promoteToAdmin(m.id); }}>
                    <Button variant="secondary" className="px-3 py-2 text-xs">Promote to admin</Button>
                  </form>
                )}
                {m.is_active ? (
                  <form action={async () => { "use server"; await deactivateMember(m.id); }}>
                    <Button variant="secondary" className="px-3 py-2 text-xs">Deactivate</Button>
                  </form>
                ) : (
                  <form action={async () => { "use server"; await reactivateMember(m.id); }}>
                    <Button variant="secondary" className="px-3 py-2 text-xs">Reactivate</Button>
                  </form>
                )}
                <form action={async () => { "use server"; await removeMember(m.id); }}>
                  <Button variant="danger" className="px-3 py-2 text-xs">Remove</Button>
                </form>
              </>
            )}
          </div>
        </Card>
      ))}
      {(members ?? []).length === 0 && (
        <p className="text-sm text-charcoal/50">No members yet.</p>
      )}
    </div>
  );
}
