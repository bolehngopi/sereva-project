"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DemoLaunchButtonProps {
  label?: string;
  variant?: "primary" | "secondary" | "subtle";
  className?: string;
}

/**
 * Masuk otomatis 1 klik ke akun demo publik Sereva dengan data sampel 7 hari.
 */
export function DemoLaunchButton({
  label = "Coba Ruang Kerja Demo (1-Klik)",
  variant = "primary",
  className = "",
}: DemoLaunchButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLaunch() {
    setError(null);
    setIsPending(true);
    try {
      const res = await fetch("/api/demo", { method: "POST" });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "Tidak dapat membuka ruang kerja demo.");
      }
      router.push("/workspace");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal masuk ke mode demo.",
      );
      setIsPending(false);
    }
  }

  const styles =
    variant === "primary"
      ? "bg-sage text-white hover:bg-sage-deep shadow-[0_6px_18px_-6px_rgba(76,112,92,0.55)]"
      : variant === "secondary"
        ? "border border-sage/25 bg-sage-tint text-sage-deep hover:bg-[#dce8df]"
        : "border border-linen bg-surface text-ink hover:bg-oat";

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleLaunch}
        disabled={isPending}
        className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-65 ${styles} ${className}`}
      >
        <Sparkles className="size-4 shrink-0" />
        <span>{isPending ? "Menyiapkan ruang kerja 7 hari…" : label}</span>
      </button>
      {error ? (
        <p role="alert" className="text-xs font-medium text-terracotta">
          {error}
        </p>
      ) : null}
    </div>
  );
}
