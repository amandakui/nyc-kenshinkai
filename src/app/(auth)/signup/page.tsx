"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/Button";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, phone },
        emailRedirectTo: `${window.location.origin}/verify`,
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center space-y-3">
        <h2 className="text-lg font-semibold text-navy">Check your email</h2>
        <p className="text-sm text-charcoal/70">
          We sent a verification link to <strong>{email}</strong>. Verify your
          email to finish creating your account.
        </p>
        <Link href="/login" className="text-navy text-sm font-medium underline">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">Create your account</h2>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Full name
        </label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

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

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Phone number
        </label>
        <input
          required
          type="tel"
          placeholder="For SMS practice reminders"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Password
        </label>
        <input
          required
          minLength={8}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating account..." : "Sign up"}
      </Button>

      <p className="text-center text-sm text-charcoal/60">
        Already have an account?{" "}
        <Link href="/login" className="text-navy font-medium underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
