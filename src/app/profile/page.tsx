import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { updateNotificationPrefs } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { profile } = await getCurrentUser();
  if (!profile) redirect("/login?redirect=/profile");

  return (
    <div className="mx-auto max-w-md px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold text-charcoal">Profile</h1>

      <Card className="p-5">
        <p className="font-medium text-charcoal">{profile.name}</p>
        <p className="text-sm text-charcoal/60">{profile.email}</p>
      </Card>

      <Card className="p-5">
        <h2 className="text-base font-semibold text-charcoal mb-3">
          Notification preferences
        </h2>
        <form action={updateNotificationPrefs} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal/80 mb-1">
              Phone number
            </label>
            <input
              name="phone"
              type="tel"
              defaultValue={profile.phone ?? ""}
              className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
            />
          </div>
          <label className="flex items-center gap-3 tap-target">
            <input
              type="checkbox"
              name="notify_email"
              defaultChecked={profile.notify_email}
              className="h-5 w-5"
            />
            <span className="text-sm text-charcoal/80">Email notifications</span>
          </label>
          <label className="flex items-center gap-3 tap-target">
            <input
              type="checkbox"
              name="notify_sms"
              defaultChecked={profile.notify_sms}
              className="h-5 w-5"
            />
            <span className="text-sm text-charcoal/80">SMS notifications</span>
          </label>
          <Button type="submit" className="w-full">Save preferences</Button>
        </form>
      </Card>
    </div>
  );
}
