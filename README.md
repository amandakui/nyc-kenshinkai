# NYC Kenshinkai

Scheduling and community hub for the NYC Kenshinkai kendo dojo. Next.js (App Router) + Tailwind + Supabase.

## Setup

1. Create a Supabase project, then run `supabase/migrations/0001_init.sql` against it (SQL editor or `supabase db push`).
2. In Supabase Auth settings, enable "Confirm email" and set the Site URL / redirect URLs to your deployment (and `http://localhost:3000` for local dev).
3. Copy `.env.local.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` — from Supabase project settings.
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — from [Resend](https://resend.com).
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` — from [Twilio](https://twilio.com).
   - `CRON_SECRET` — any random string; used to authorize the cron endpoints below.
4. Promote your first user to admin manually in Supabase: `update public.users set role = 'admin' where email = 'you@example.com';`
5. `npm install && npm run dev`

## Cron jobs

Two endpoints need to be hit on a schedule (configured for Vercel Cron in `vercel.json`, sending `Authorization: Bearer $CRON_SECRET` automatically):

- `GET /api/cron/generate-recurring` — daily. Extends every weekly-recurring practice series so 8 weeks of future occurrences always exist.
- `GET /api/cron/reminders` — hourly. Sends the 24-hour-before reminder (email/SMS) to confirmed attendees of practices starting in the next 23–25 hours.

If not deploying to Vercel, schedule these with any cron runner, sending the same `Authorization: Bearer <CRON_SECRET>` header.

## Roles

- **Guest** — can view `/schedule` and practice details, but must log in to RSVP.
- **Member** — default role on signup; can RSVP and manage their own notification preferences.
- **Admin** — full access to `/admin`: practice CRUD (including recurring series), sensei roster, locations, member management, and CSV attendee export.

## Notes

- Phase 2 (not built): payments, store, push notifications.
