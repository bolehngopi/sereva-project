"use client";

import { ArrowRight, CheckCircle2, Eye, Wind, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { APPLE_EASE, APPLE_SPRING } from "@/components/motion/motion-config";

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
    scale: 1.18,
    hint: "Isi paru-parumu perlahan lewat hidung tanpa terburu-buru",
  },
  {
    label: "Tahan lembut",
    scale: 1.18,
    hint: "Kendurkan rahang dan turunkan bahumu perlahan",
  },
  {
    label: "Hembuskan perlahan",
    scale: 0.82,
    hint: "Lepaskan ketegangan lewat hembusan napas yang stabil",
  },
  {
    label: "Jeda tenang",
    scale: 0.82,
    hint: "Rasakan ruang hening sejenak sebelum tarikan berikutnya",
  },
] as const;

const EYE_PROMPTS = [
  "Alihkan pandangan ke objek sejauh minimal 6 meter dari layar",
  "Berkedip pelan 10 kali untuk melembapkan mata",
  "Ikuti perlahan lintasan angka delapan di layar dengan bola mata",
  "Tutup mata sejenak dan istirahatkan kelopak mata",
] as const;

export function SomaticGuideOverlay(props: SomaticGuideOverlayProps) {
  return (
    <AnimatePresence>
      {props.open ? (
        <SomaticGuideSession
          key={`${props.reason}-${props.durationSeconds ?? 60}`}
          reason={props.reason}
          durationSeconds={props.durationSeconds ?? 60}
          onComplete={props.onComplete}
          onClose={props.onClose}
        />
      ) : null}
    </AnimatePresence>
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

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (!finished && elapsed >= 5) {
          onComplete(elapsed);
        }
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, elapsed, onComplete, onClose]);

  const cycleSecond = elapsed % 16;
  const phaseIndex = Math.floor(cycleSecond / 4);
  const phase = BREATH_PHASES[phaseIndex] ?? BREATH_PHASES[0];
  const phaseCountdown = 4 - (cycleSecond % 4);
  const eyePrompt = EYE_PROMPTS[Math.floor(elapsed / 15) % EYE_PROMPTS.length];
  const progress = Math.min(1, elapsed / Math.max(1, durationSeconds));

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Panduan jeda somatik"
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.99 }}
      transition={{ duration: 0.24, ease: APPLE_EASE }}
      className="sanctuary-backdrop fixed inset-0 z-50 flex flex-col items-center justify-between overflow-y-auto px-6 py-8 text-[#ebf2ed]"
    >
      <div className="flex w-full max-w-2xl items-center justify-between gap-4 border-b border-[rgba(235,242,237,0.08)] pb-4">
        <div className="flex items-center gap-2 text-sm text-[#9cb2a6]">
          <Wind aria-hidden="true" className="size-4 text-[#52c78e]" strokeWidth={1.5} />
          <span>
            {reason === "overwhelmed"
              ? "Jeda somatik 60 detik"
              : "Jeda pemulihan terjadwal"}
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
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[rgba(235,242,237,0.12)] bg-[#1f3028] px-3 text-xs font-medium text-[#ebf2ed] transition-colors duration-150 hover:bg-[#283e34]"
        >
          <kbd className="keycap-dark">Esc</kbd>
          <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="my-8 flex w-full max-w-xl flex-col items-center text-center">
        {/* Apple Segmented Control with Spring Pill */}
        <div className="mb-8 inline-flex rounded-[11px] border border-[rgba(235,242,237,0.1)] bg-[#17241e] p-1">
          {(
            [
              { id: "breathing", label: "Pernapasan 4-4-4-4", icon: Wind },
              { id: "eye_rest", label: "Relaksasi mata 20-20-20", icon: Eye },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-4 text-xs font-medium transition-colors duration-150 ${
                  active ? "text-[#111c17]" : "text-[#9cb2a6] hover:text-[#ebf2ed]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="somatic-tab-pill"
                    transition={APPLE_SPRING}
                    className="absolute inset-0 rounded-lg bg-[#ebf2ed]"
                  />
                ) : null}
                <Icon aria-hidden="true" className="relative z-10 size-4" strokeWidth={1.5} />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {finished ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <CheckCircle2
              aria-hidden="true"
              className="size-10 text-[#52c78e]"
              strokeWidth={1.5}
            />
            <h2 className="text-[28px] leading-tight font-medium text-[#ebf2ed]">
              Napasmu sudah lebih tenang
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#9cb2a6]">
              {reason === "overwhelmed"
                ? "Sekarang pikiran lebih lapang. Kamu bisa lanjut mengurai beban pikiran lewat Refleksi CBT atau kembali ke timer."
                : "Jeda pemulihan tercatat ke Analitik. Siap melanjutkan dengan ritme yang tenang."}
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
                  stroke="rgba(235, 242, 237, 0.08)"
                  strokeWidth="2"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="98"
                  fill="none"
                  stroke="#52c78e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 98}
                  strokeDashoffset={2 * Math.PI * 98 * (1 - progress)}
                  transform="rotate(-90 120 120)"
                  style={{ transition: "stroke-dashoffset 0.9s linear" }}
                />
                <motion.g
                  animate={{ scale: phase.scale }}
                  transition={{ duration: 3.6, ease: APPLE_EASE }}
                  style={{ originX: "120px", originY: "120px" }}
                >
                  <circle
                    cx="120"
                    cy="120"
                    r="62"
                    fill="rgba(82, 199, 142, 0.13)"
                  />
                  <circle
                    cx="120"
                    cy="120"
                    r="40"
                    fill="rgba(82, 199, 142, 0.24)"
                  />
                </motion.g>
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4">
                <p className="text-xl font-medium text-[#ebf2ed]">
                  {phase.label}
                </p>
                <p className="mt-1 font-mono text-base text-[#9cb2a6] tabular-nums">
                  {phaseCountdown} dtk
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-md text-sm text-[#9cb2a6]">{phase.hint}</p>
            <p className="mt-2 font-mono text-xs text-[#82998d] tabular-nums">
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
                  stroke="rgba(235, 242, 237, 0.2)"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
                <circle r="9" fill="#52c78e">
                  <animateMotion
                    dur="10s"
                    repeatCount="indefinite"
                    path="M 40 80 C 40 30, 110 30, 130 80 C 150 130, 220 130, 220 80 C 220 30, 150 30, 130 80 C 110 130, 40 130, 40 80 Z"
                  />
                </circle>
              </svg>
            </div>
            <h3 className="text-xl font-medium text-[#ebf2ed]">
              Lembutkan pandanganmu
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#9cb2a6]">
              {eyePrompt}
            </p>
            <p className="mt-3 font-mono text-xs text-[#82998d] tabular-nums">
              Tersisa {secondsLeft} detik
            </p>
          </>
        )}
      </div>

      <div className="flex w-full max-w-xl flex-wrap items-center justify-center gap-3 border-t border-[rgba(235,242,237,0.08)] pt-5">
        <Link
          href="/workspace/reframe"
          onClick={() => {
            if (!finished && elapsed >= 5) {
              onComplete(elapsed);
            }
          }}
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[#ebf2ed] px-5 text-sm font-medium text-[#111c17] transition-colors duration-150 hover:bg-white"
        >
          <span>Lanjut ke Refleksi CBT</span>
          <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </Link>

        <button
          type="button"
          onClick={() => {
            if (!finished && elapsed >= 5) {
              onComplete(elapsed);
            }
            onClose();
          }}
          className="inline-flex h-11 cursor-pointer items-center rounded-[10px] border border-[rgba(235,242,237,0.12)] bg-[#1f3028] px-5 text-sm font-medium text-[#ebf2ed] transition-colors duration-150 hover:bg-[#283e34]"
        >
          {finished ? "Kembali ke timer" : "Akhiri lebih awal"}
        </button>
      </div>
    </motion.div>
  );
}
