"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/Button";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(
        error.message.includes("Email not confirmed")
          ? "Please verify your email before logging in."
          : "Invalid email or password."
      );
      return;
    }

    router.push(params.get("redirect") || "/schedule");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">Welcome back</h2>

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
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-charcoal/80">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs text-navy underline">
            Forgot password?
          </Link>
        </div>
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Logging in..." : "Log in"}
      </Button>

      <p className="text-center text-sm text-charcoal/60">
        New to the dojo?{" "}
        <Link href="/signup" className="text-navy font-medium underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
