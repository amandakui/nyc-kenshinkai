import Link from "next/link";

export default function VerifyPage() {
  return (
    <div className="text-center space-y-3">
      <h2 className="text-lg font-semibold text-navy">Email verified</h2>
      <p className="text-sm text-charcoal/70">
        Your email is confirmed. You can now log in to your account.
      </p>
      <Link
        href="/login"
        className="inline-block tap-target rounded-xl bg-navy text-white px-5 py-3 text-sm font-semibold"
      >
        Go to log in
      </Link>
    </div>
  );
}
