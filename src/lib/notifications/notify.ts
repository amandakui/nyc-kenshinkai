import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/notifications/email";
import { sendSms } from "@/lib/notifications/sms";
import type { NotificationEvent } from "@/types/database";

const eventSubjects: Record<NotificationEvent, (title: string) => string> = {
  created: (t) => `New practice scheduled: ${t}`,
  cancelled: (t) => `Practice cancelled: ${t}`,
  updated: (t) => `Practice details updated: ${t}`,
  reminder_24h: (t) => `Reminder: ${t} is tomorrow`,
};

function eventBody(event: NotificationEvent, practice: any) {
  const when = new Date(practice.start_time).toLocaleString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const location = practice.location?.name ? ` at ${practice.location.name}` : "";

  switch (event) {
    case "created":
      return `A new practice "${practice.title}" has been scheduled for ${when}${location}.`;
    case "cancelled":
      return `The practice "${practice.title}" scheduled for ${when}${location} has been cancelled.`;
    case "updated":
      return `Details for "${practice.title}" (${when}${location}) have changed. Check the schedule for the latest.`;
    case "reminder_24h":
      return `Reminder: "${practice.title}" is happening ${when}${location}. See you on the floor!`;
  }
}

/**
 * Notifies confirmed attendees of a practice event.
 * On "created"/"updated" with no attendees yet, this is a no-op (nothing confirmed yet).
 */
export async function notifyPracticeEvent(
  practiceId: string,
  event: NotificationEvent,
  excludeUserIds: string[] = []
) {
  const admin = createAdminClient();

  const { data: practice } = await admin
    .from("practices")
    .select("*, location:locations(*)")
    .eq("id", practiceId)
    .single();

  if (!practice) return;

  const { data: attendance } = await admin
    .from("attendance")
    .select("user:users(id,name,email,phone,notify_email,notify_sms)")
    .eq("practice_id", practiceId);

  const excluded = new Set(excludeUserIds);
  const recipients = (attendance ?? [])
    .map((a: any) => a.user)
    .filter(Boolean)
    .filter((u: any) => !excluded.has(u.id));
  if (recipients.length === 0) return;

  const subject = eventSubjects[event](practice.title);
  const body = eventBody(event, practice);

  for (const user of recipients) {
    if (user.notify_email && user.email) {
      const status = await sendEmail(user.email, subject, body);
      await admin.from("notifications").insert({
        user_id: user.id,
        practice_id: practiceId,
        channel: "email",
        event,
        subject,
        body,
        status,
      });
    }
    if (user.notify_sms && user.phone) {
      const status = await sendSms(user.phone, `${subject} — ${body}`);
      await admin.from("notifications").insert({
        user_id: user.id,
        practice_id: practiceId,
        channel: "sms",
        event,
        subject,
        body,
        status,
      });
    }
  }
}
