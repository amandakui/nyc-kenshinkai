import twilio from "twilio";

const client =
  process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

export async function sendSms(to: string, body: string): Promise<string> {
  if (!client || !process.env.TWILIO_FROM_NUMBER) return "skipped_no_api_key";

  try {
    await client.messages.create({
      to,
      from: process.env.TWILIO_FROM_NUMBER,
      body,
    });
    return "sent";
  } catch (e) {
    return `failed: ${e instanceof Error ? e.message : "unknown error"}`;
  }
}
