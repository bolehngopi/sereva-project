"use client";

import { ArrowRight, CheckCircle2, Eye, Wind, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface SomaticGuideOverlayProps {
  open: boolean;
  reason: "overwhelmed" | "break";
  durationSeconds?: number;
  onComplete: (actualSeconds: number) => void;
  onClose: () => void;
}

type GuideTab = "breathing" | "eye_rest";

const BREATH_PHASES = [
  {
    label: "Tarik napas pelan",
    seconds: 4,
    scale: 1.18,
    hint: "Isi paru-parumu perlahan lewat hidung tanpa terburu-buru",
  },
  {
    label: "Tahan lembut",
    seconds: 4,
    scale: 1.18,
    hint: "Kendurkan rahang dan turunkan bahumu perlahan",
  },
  {
    label: "Hembuskan perlahan",
    seconds: 4,
    scale: 0.82,
    hint: "Lepaskan ketegangan lewat hembusan napas yang panjang dan stabil",
  },
  {
    label: "Jeda tenang",
    seconds: 4,
    scale: 0.82,
    hint: "Rasakan ruang hening sejenak sebelum tarikan napas berikutnya",
  },
] as const;

const EYE_PROMPTS = [
  "Alihkan pandangan ke objek sejauh minimal 6 meter dari layarmu.",
  "Berkediplah pelan 10 kali untuk melembapkan mata dan mengurangi silau.",
  "Ikuti perlahan lintasan angka delapan di layar dengan bola matamu saja.",
  "Tutup mata sejenak dan hangatnya telapak tanganmu boleh diletakkan ringan di depan mata.",
] as const;

export function SomaticGuideOverlay(props: SomaticGuideOverlayProps) {
  if (!props.open) return null;
  return (
    <SomaticGuideSession
      key={`${props.reason}-${props.durationSeconds ?? 60}`}
      reason={props.reason}
      durationSeconds={props.durationSeconds ?? 60}
      onComplete={props.onComplete}
      onClose={props.onClose}
    />
  );
}

function SomaticGuideSession({
  reason,
  durationSeconds,
  onComplete,
  onClose,
}: Omit<SomaticGuideOverlayProps, "open"> & { durationSeconds: number }) {
  const [tab, setTab] = useState<GuideTab>("breathing");
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          onComplete(durationSeconds);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [finished, durationSeconds, onComplete]);

  const cycleSecond = elapsed % 16;
  const phaseIndex = Math.floor(cycleSecond / 4);
  const phase = BREATH_PHASES[phaseIndex] ?? BREATH_PHASES[0];
  const phaseCountdown = 4 - (cycleSecond % 4);
  const eyePrompt = EYE_PROMPTS[Math.floor(elapsed / 15) % EYE_PROMPTS.length];
  const progress = Math.min(1, elapsed / Math.max(1, durationSeconds));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Jeda Somatik"
      className="sanctuary-backdrop fixed inset-0 z-50 flex flex-col items-center justify-between overflow-y-auto px-4 py-6 text-[#f5f2eb] sm:px-8 sm:py-10"
    >
      <div className="flex w-full max-w-2xl items-center justify-between gap-4">
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-[#cbe0d3]">
          <Wind className="size-3.5" />
          <span>
            {reason === "overwhelmed"
              ? "Pemulihan Cepat · Jeda Somatik 60 Detik"
              : "Jeda Pemulihan Terjadwal"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!finished && elapsed >= 5) {
              onComplete(elapsed);
            }
            onClose();
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#dbe8e0] transition-colors hover:bg-white/20"
        >
          <X className="size-3.5" />
          <span>Tutup</span>
        </button>
      </div>

      <div className="my-6 flex w-full max-w-xl flex-col items-center text-center">
        <div className="mb-8 inline-flex rounded-2xl border border-white/15 bg-white/10 p-1">
          <button
            type="button"
            onClick={() => setTab("breathing")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              tab === "breathing"
                ? "bg-[#e7f1ea] text-[#172720]"
                : "text-[#c8dcd0] hover:text-white"
            }`}
          >
            <Wind className="size-3.5" />
            <span>Pernapasan Kotak 4-4-4-4</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("eye_rest")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              tab === "eye_rest"
                ? "bg-[#e7f1ea] text-[#172720]"
                : "text-[#c8dcd0] hover:text-white"
            }`}
          >
            <Eye className="size-3.5" />
            <span>Relaksasi Mata 20-20-20</span>
          </button>
        </div>

        {finished ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-[#4c705c] text-white shadow-lg">
              <CheckCircle2 className="size-8" />
            </span>
            <h2 className="font-serif text-3xl font-semibold">
              Napasmu sudah jauh lebih tenang.
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#c6d9ce]">
              {reason === "overwhelmed"
                ? "Sekarang pikiranmu lebih lapang. Mau lanjut mengurai beban pikiran lewat Refleksi CBT 60 detik?"
                : "Jeda pemulihan sudah tercatat ke Analitik Fokusmu. Siap kembali ke ruang kerja pelan-pelan?"}
            </p>
          </div>
        ) : tab === "breathing" ? (
          <>
            <div className="relative flex size-64 items-center justify-center sm:size-72">
              <svg
                viewBox="0 0 240 240"
                className="size-full overflow-visible"
                aria-hidden="true"
              >
                <circle
                  cx="120"
                  cy="120"
                  r="98"
                  fill="none"
                  stroke="rgba(184, 212, 194, 0.16)"
                  strokeWidth="2"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="98"
                  fill="none"
                  stroke="#9fc3ad"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 98}
                  strokeDashoffset={2 * Math.PI * 98 * (1 - progress)}
                  transform="rotate(-90 120 120)"
                  style={{ transition: "stroke-dashoffset 0.9s linear" }}
                />
                <g
                  style={{
                    transformOrigin: "120px 120px",
                    transform: `scale(${phase.scale})`,
                    transition: "transform 3.8s ease-in-out",
                  }}
                >
                  <circle
                    cx="120"
                    cy="120"
                    r="66"
                    fill="rgba(124, 173, 142, 0.22)"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r="48"
                    fill="rgba(159, 195, 173, 0.34)"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r="30"
                    fill="rgba(231, 241, 234, 0.22)"
                    stroke="rgba(231, 241, 234, 0.65)"
                    strokeWidth="1.5"
                  />
                </g>
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4">
                <p className="font-serif text-xl font-semibold text-white sm:text-2xl">
                  {phase.label}
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#cbe0d3] tabular-nums">
                  {phaseCountdown} dtk
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm text-[#c6d9ce]">{phase.hint}</p>
            <p className="mt-2 font-mono text-xs text-[#9cb6a7] tabular-nums">
              Tersisa {secondsLeft} detik
            </p>
          </>
        ) : (
          <>
            <div className="relative flex size-64 items-center justify-center sm:size-72">
              <svg viewBox="0 0 260 160" className="w-full" aria-hidden="true">
                <path
                  d="M 40 80 C 40 30, 110 30, 130 80 C 150 130, 220 130, 220 80 C 220 30, 150 30, 130 80 C 110 130, 40 130, 40 80 Z"
                  fill="none"
                  stroke="rgba(159, 195, 173, 0.35)"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                <circle r="11" fill="#cbe0d3" opacity="0.95">
                  <animateMotion
                    dur="10s"
                    repeatCount="indefinite"
                    path="M 40 80 C 40 30, 110 30, 130 80 C 150 130, 220 130, 220 80 C 220 30, 150 30, 130 80 C 110 130, 40 130, 40 80 Z"
                  />
                </circle>
              </svg>
            </div>
            <h3 className="font-serif text-2xl font-semibold text-white">
              Lembutkan Pandanganmu
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#c6d9ce]">
              {eyePrompt}
            </p>
            <p className="mt-3 font-mono text-xs text-[#9cb6a7] tabular-nums">
              Tersisa {secondsLeft} detik
            </p>
          </>
        )}
      </div>

      <div className="flex w-full max-w-xl flex-wrap items-center justify-center gap-3">
        <Link
          href="/workspace/reframe"
          onClick={() => {
            if (!finished && elapsed >= 5) {
              onComplete(elapsed);
            }
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#e7f1ea] px-5 text-sm font-semibold text-[#172720] shadow-sm transition-colors hover:bg-white"
        >
          <span>Lanjut ke Refleksi CBT AI</span>
          <ArrowRight className="size-4" />
        </Link>

        <button
          type="button"
          onClick={() => {
            if (!finished && elapsed >= 5) {
              onComplete(elapsed);
            }
            onClose();
          }}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 text-sm font-medium text-[#e7f1ea] transition-colors hover:bg-white/20"
        >
          <span>{finished ? "Kembali ke Timer" : "Akhiri Lebih Awal"}</span>
        </button>
      </div>
    </div>
  );
}
