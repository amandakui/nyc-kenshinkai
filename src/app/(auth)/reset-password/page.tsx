"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/Button";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setDone(true);
    setTimeout(() => router.push("/schedule"), 1500);
  }

  if (done) {
    return (
      <div className="text-center space-y-2">
        <h2 className="text-lg font-semibold text-navy">Password updated</h2>
        <p className="text-sm text-charcoal/70">Redirecting you to your schedule...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-lg font-semibold text-navy">Set a new password</h2>

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          New password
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

      <div>
        <label className="block text-sm font-medium text-charcoal/80 mb-1">
          Confirm password
        </label>
        <input
          required
          minLength={8}
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="tap-target w-full rounded-xl border border-charcoal/15 px-3 py-2 outline-none focus:border-navy"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Updating..." : "Update password"}
      </Button>
    </form>
  );
}
