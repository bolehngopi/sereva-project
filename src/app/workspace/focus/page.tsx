import type { Metadata } from "next";
import { Suspense } from "react";
import { DeepWorkTimer } from "@/components/focus/deep-work-timer";

export const metadata: Metadata = {
  title: "Fokus Mendalam & Timer Somatik — Sereva",
  description:
    "Ruang fokus bebas distraksi dengan suara ambient Web Audio API dan panduan pernapasan somatik.",
};

export default function FocusPage() {
  return (
    <Suspense
      fallback={
        <div className="calm-card h-[520px] animate-pulse rounded-[32px]" />
      }
    >
      <DeepWorkTimer />
    </Suspense>
  );
}
