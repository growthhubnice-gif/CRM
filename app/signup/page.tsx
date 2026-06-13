"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AuthShell } from "@/components/auth-shell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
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
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (error) {
        throw error;
      }

      if (data.session && data.user) {
        startTransition(() => {
          router.push("/");
          router.refresh();
        });
        return;
      }

      setFeedback(
        "Account created. If email confirmation is enabled in Supabase, verify your email and then log in.",
      );
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Unable to create account right now.",
      );
    }
  }

  return (
    <AuthShell
      mode="signup"
      subtitle="Create an account to access the CRM."
      title="Create account"
    >
      <form className="auth-form" onSubmit={handleSignup}>
        <div className="field-full">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            value={name}
          />
        </div>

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
            placeholder="Create a password"
            type="password"
            value={password}
          />
        </div>

        {feedback ? <div className="notice">{feedback}</div> : null}

        <button className="button auth-submit" disabled={isPending} type="submit">
          {isPending ? "Creating account..." : "Sign up"}
        </button>
      </form>
    </AuthShell>
  );
}
