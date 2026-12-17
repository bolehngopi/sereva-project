"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DemoLaunchButtonProps {
  label?: string;
  variant?: "primary" | "secondary" | "inverted";
  className?: string;
}

/**
 * Masuk otomatis 1 klik ke akun demo publik Sereva dengan data sampel 7 hari.
 */
export function DemoLaunchButton({
  label = "Coba ruang kerja demo",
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
        throw new Error(data?.error || "Tidak dapat membuka ruang kerja demo");
      }
      router.push("/workspace");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal masuk ke mode demo",
      );
      setIsPending(false);
    }
  }

  const styles =
    variant === "primary"
      ? "bg-sage text-white hover:bg-sage-deep"
      : variant === "inverted"
        ? "bg-[#ebf2ed] text-[#111c17] hover:bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
        : "border border-linen-strong bg-surface text-ink hover:bg-subtle";

  return (
    <div
      className={`inline-flex flex-col gap-1.5 ${className.includes("w-full") ? "w-full" : ""}`}
    >
      <button
        type="button"
        onClick={handleLaunch}
        disabled={isPending}
        className={`inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-5 text-sm font-medium transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-60 ${styles} ${className}`}
      >
        <span>{isPending ? "Menyiapkan ruang kerja…" : label}</span>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
      </button>
      {error ? (
        <p role="alert" className="text-xs font-medium text-terracotta">
          {error}
        </p>
      ) : null}
    </div>
  );
}
