import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendEmail(
  to: string,
  subject: string,
  body: string
): Promise<string> {
  if (!resend) return "skipped_no_api_key";

  try {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "NYC Kenshinkai <notifications@nyckenshinkai.org>",
      to,
      subject,
      text: body,
    });
    return error ? `failed: ${error.message}` : "sent";
  } catch (e) {
    return `failed: ${e instanceof Error ? e.message : "unknown error"}`;
  }
}
