"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleSignOut() {
    setIsPending(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleSignOut}
      className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-xl border border-linen bg-surface px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-oat hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending ? "Keluar…" : "Keluar"}
    </button>
  );
}
