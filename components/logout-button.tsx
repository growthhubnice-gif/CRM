"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleLogout() {
    setMessage(null);

    if (!isSupabaseConfigured()) {
      router.push("/login");
      return;
    }

    try {
      const supabase = createClient();
      await supabase.auth.signOut();

      startTransition(() => {
        router.push("/login");
        router.refresh();
      });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to sign out right now.",
      );
    }
  }

  return (
    <div className="logout-control">
      <button
        className="button-secondary logout-button"
        onClick={handleLogout}
        type="button"
        disabled={isPending}
      >
        <LogOut size={18} />
        {isPending ? "Closing session..." : "Logout"}
      </button>
      {message ? <div className="footer-note">{message}</div> : null}
    </div>
  );
}
