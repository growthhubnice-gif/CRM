"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AuthShell } from "@/components/auth-shell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!isSupabaseConfigured()) {
      setFeedback(
        "Supabase keys are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env file.",
      );
      return;
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      startTransition(() => {
        router.push("/");
        router.refresh();
      });
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Unable to sign in right now.",
      );
    }
  }

  return (
    <AuthShell
      mode="login"
      subtitle="Sign in with your account to continue."
      title="Welcome back"
    >
      <form className="auth-form" onSubmit={handleLogin}>
        <div className="field-full">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
            type="email"
            value={email}
          />
        </div>

        <div className="field-full">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            type="password"
            value={password}
          />
        </div>

        {feedback ? <div className="notice">{feedback}</div> : null}

        <button className="button auth-submit" disabled={isPending} type="submit">
          {isPending ? "Signing in..." : "Login"}
        </button>
      </form>
    </AuthShell>
  );
}
