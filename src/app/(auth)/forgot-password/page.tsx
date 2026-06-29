"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="text-center space-y-3">
        <h2 className="text-lg font-semibold text-navy">Check your email</h2>
        <p className="text-sm text-charcoal/70">
          If an account exists for <strong>{email}</strong>, a password reset
          link is on its way.
        </p>
        <Link href="/login" className="text-navy text-sm font-medium underline">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">Reset your password</h2>
      <p className="text-sm text-charcoal/60">
        Enter the email on your account and we&apos;ll send you a reset link.
      </p>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Email
        </label>
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Sending..." : "Send reset link"}
      </Button>

      <p className="text-center text-sm text-charcoal/60">
        <Link href="/login" className="text-navy font-medium underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}
