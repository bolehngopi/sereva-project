"use client";

import {
  CheckCircle2,
  Expand,
  HeartPulse,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SerevaLogo } from "@/components/brand/sereva-logo";
import {
  AMBIENT_SOUNDS,
  AmbientAudioEngine,
  type AmbientSoundId,
} from "@/lib/ambient-audio";
import type { CognitiveLoadLevel, PlannerTaskItem } from "@/lib/planner-engine";
import { SomaticGuideOverlay } from "./somatic-guide-modal";

const DURATION_PRESETS = [
  { label: "1m Demo", minutes: 1 },
  { label: "15 mnt", minutes: 15 },
  { label: "25 mnt", minutes: 25 },
  { label: "35 mnt", minutes: 35 },
  { label: "45 mnt", minutes: 45 },
] as const;

const LOAD_LABEL: Record<CognitiveLoadLevel, string> = {
  LOW: "Ringan",
  MEDIUM: "Sedang",
  HIGH: "Berat",
};

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function DeepWorkTimer() {
  const searchParams = useSearchParams();
  const initialTaskId = searchParams.get("taskId");
  const initialMode = searchParams.get("mode");
  const initialMinutesParam = Number(searchParams.get("minutes"));

  const defaultMinutes =
    Number.isFinite(initialMinutesParam) &&
    initialMinutesParam >= 1 &&
    initialMinutesParam <= 120
      ? initialMinutesParam
      : 25;

  const [tasks, setTasks] = useState<PlannerTaskItem[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    initialTaskId || "",
  );
  const [plannedMinutes, setPlannedMinutes] = useState<number>(defaultMinutes);
  const [secondsLeft, setSecondsLeft] = useState<number>(defaultMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFullscreenSanctuary, setIsFullscreenSanctuary] = useState(false);
  const [markTaskDoneOnFinish, setMarkTaskDoneOnFinish] = useState(false);

  const [ambientSound, setAmbientSound] = useState<AmbientSoundId>("none");
  const [volume, setVolume] = useState<number>(0.45);
  const audioEngineRef = useRef<AmbientAudioEngine | null>(null);

  const [somaticOpen, setSomaticOpen] = useState<boolean>(
    initialMode === "overwhelmed" || initialMode === "break",
  );
  const [somaticReason, setSomaticReason] = useState<"overwhelmed" | "break">(
    initialMode === "break" ? "break" : "overwhelmed",
  );

  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchTasks() {
      try {
        const res = await fetch("/api/tasks", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { tasks: PlannerTaskItem[] };
        if (!active) return;
        const openTasks = data.tasks.filter((t) => t.status !== "COMPLETED");
        setTasks(openTasks);
        if (!initialTaskId && openTasks.length > 0) {
          setSelectedTaskId(openTasks[0].id);
        }
      } catch {
        // abaikan
      }
    }
    void fetchTasks();
    return () => {
      active = false;
    };
  }, [initialTaskId]);

  useEffect(() => {
    audioEngineRef.current = new AmbientAudioEngine();
    return () => {
      audioEngineRef.current?.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  const logSession = useCallback(
    async (payload: {
      type: "FOCUS" | "BREAK" | "SOMATIC_RESET";
      plannedMins: number;
      actualSecs: number;
      interruptedByOverwhelm?: boolean;
      markTaskCompleted?: boolean;
    }) => {
      try {
        const res = await fetch("/api/sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            taskId: payload.type === "FOCUS" ? selectedTaskId || null : null,
            type: payload.type,
            plannedMinutes: Math.max(1, payload.plannedMins),
            actualSeconds: Math.max(1, payload.actualSecs),
            ambientSound,
            interruptedByOverwhelm: payload.interruptedByOverwhelm ?? false,
            markTaskCompleted: payload.markTaskCompleted ?? false,
          }),
        });
        if (res.ok) {
          setSessionNotice(
            payload.type === "FOCUS"
              ? `Sesi fokus (${Math.max(1, Math.round(payload.actualSecs / 60))} mnt) tercatat ke Analitik Burnout.`
              : "Jeda pemulihan somatik berhasil dicatat ke rasio istirahatmu.",
          );
        }
      } catch {
        // non-blocking
      }
    },
    [selectedTaskId, ambientSound],
  );

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          void logSession({
            type: "FOCUS",
            plannedMins: plannedMinutes,
            actualSecs: plannedMinutes * 60,
            markTaskCompleted: markTaskDoneOnFinish,
          });
          setSomaticReason("break");
          setSomaticOpen(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, plannedMinutes, markTaskDoneOnFinish, logSession]);

  useEffect(() => {
    if (!isFullscreenSanctuary) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsFullscreenSanctuary(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreenSanctuary]);

  function handleSelectAmbient(sound: AmbientSoundId) {
    setAmbientSound(sound);
    audioEngineRef.current?.setSound(sound, volume);
  }

  function handleVolumeChange(nextVolume: number) {
    setVolume(nextVolume);
    audioEngineRef.current?.setVolume(nextVolume);
  }

  function handleSelectDuration(minutes: number) {
    setIsRunning(false);
    setPlannedMinutes(minutes);
    setSecondsLeft(minutes * 60);
    setSessionNotice(null);
  }

  function handleResetTimer() {
    setIsRunning(false);
    setSecondsLeft(plannedMinutes * 60);
    setSessionNotice(null);
  }

  async function handleFinishEarly() {
    const elapsedSeconds = plannedMinutes * 60 - secondsLeft;
    setIsRunning(false);
    const recordedSeconds =
      elapsedSeconds >= 10 ? elapsedSeconds : plannedMinutes * 60;
    await logSession({
      type: "FOCUS",
      plannedMins: plannedMinutes,
      actualSecs: recordedSeconds,
      markTaskCompleted: markTaskDoneOnFinish,
    });
    setSecondsLeft(plannedMinutes * 60);
  }

  function handleOverwhelmedTrigger() {
    const elapsedSeconds = plannedMinutes * 60 - secondsLeft;
    setIsRunning(false);
    void logSession({
      type: "FOCUS",
      plannedMins: plannedMinutes,
      actualSecs: elapsedSeconds >= 10 ? elapsedSeconds : 60,
      interruptedByOverwhelm: true,
    });
    setSomaticReason("overwhelmed");
    setSomaticOpen(true);
  }

  const handleSomaticComplete = useCallback(
    (actualSeconds: number) => {
      void logSession({
        type: somaticReason === "overwhelmed" ? "SOMATIC_RESET" : "BREAK",
        plannedMins: Math.max(1, Math.round(actualSeconds / 60)),
        actualSecs: actualSeconds,
      });
    },
    [logSession, somaticReason],
  );

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
  const totalSeconds = plannedMinutes * 60;
  const progress =
    totalSeconds > 0
      ? Math.min(1, (totalSeconds - secondsLeft) / totalSeconds)
      : 0;
  const radius = 114;
  const circumference = 2 * Math.PI * radius;

  const sanctuaryContent = (
    <div
      className={`sanctuary-backdrop relative flex flex-col justify-between overflow-hidden text-[#f5f2eb] shadow-xl transition-all ${
        isFullscreenSanctuary
          ? "fixed inset-0 z-40 min-h-screen rounded-none px-6 py-8 sm:px-12"
          : "rounded-[32px] border border-[#2d4339] p-6 sm:p-9"
      }`}
    >
      {/* Baris Atas */}
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {isFullscreenSanctuary ? (
            <SerevaLogo inverted />
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-[#cbe0d3]">
              <Wind className="size-3.5" />
              <span>Ruang Fokus Mendalam</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOverwhelmedTrigger}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e39c88]/40 bg-[#bc5d44]/30 px-4 py-2 text-xs font-semibold text-[#ffe0d7] transition-colors hover:bg-[#bc5d44]/45"
          >
            <HeartPulse className="size-4" />
            <span>Lagi Kewalahan</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreenSanctuary((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-[#dbe8e0] transition-colors hover:bg-white/20"
          >
            {isFullscreenSanctuary ? (
              <>
                <Minimize className="size-3.5" />
                <span>Keluar Layar Penuh</span>
              </>
            ) : (
              <>
                <Expand className="size-3.5" />
                <span>Mode Layar Penuh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tengah: Tugas Aktif & Ring Timer */}
      <div className="mx-auto my-8 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-6 w-full max-w-md">
          <label
            htmlFor="focus-task-select"
            className="text-[11px] font-semibold tracking-[0.14em] text-[#9cb6a7] uppercase"
          >
            Satu Fokus Saat Ini
          </label>
          <select
            id="focus-task-select"
            value={selectedTaskId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedTaskId(nextId);
              const found = tasks.find((t) => t.id === nextId);
              if (found && !isRunning) {
                setPlannedMinutes(found.estimatedMinutes);
                setSecondsLeft(found.estimatedMinutes * 60);
              }
            }}
            className="mt-2.5 w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium text-white focus:border-[#9fc3ad] focus:outline-none"
          >
            <option value="" className="bg-[#182821] text-white">
              Sesi Fokus Bebas (Tanpa tugas tertaut)
            </option>
            {tasks.map((task) => (
              <option
                key={task.id}
                value={task.id}
                className="bg-[#182821] text-white"
              >
                [{LOAD_LABEL[task.cognitiveLoad]}] {task.title} (
                {task.estimatedMinutes} mnt)
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex size-64 items-center justify-center sm:size-72">
          <svg viewBox="0 0 260 260" className="size-full" aria-hidden="true">
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="rgba(255,255,255,0.03)"
              stroke="rgba(184, 212, 194, 0.16)"
              strokeWidth="6"
            />
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke="#9fc3ad"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              transform="rotate(-90 130 130)"
              style={{ transition: "stroke-dashoffset 0.5s linear" }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-5xl font-semibold tracking-tight text-white tabular-nums sm:text-6xl">
              {formatClock(secondsLeft)}
            </span>
            <span className="mt-2 text-xs font-medium text-[#a5c1b0]">
              {isRunning
                ? "Sesi fokus sedang berjalan…"
                : secondsLeft === 0
                  ? "Sesi selesai — waktunya jeda"
                  : selectedTask
                    ? `Beban ${LOAD_LABEL[selectedTask.cognitiveLoad]}`
                    : "Siap dimulai kapan saja"}
            </span>
          </div>
        </div>

        {/* Pilihan Durasi */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {DURATION_PRESETS.map((preset) => (
            <button
              key={preset.minutes}
              type="button"
              onClick={() => handleSelectDuration(preset.minutes)}
              className={`cursor-pointer rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold transition-all ${
                plannedMinutes === preset.minutes
                  ? "border-[#9fc3ad] bg-[#e7f1ea] text-[#172720]"
                  : "border-white/15 bg-white/5 text-[#c8dcd0] hover:bg-white/15"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Tombol Kontrol */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="inline-flex min-h-12 min-w-44 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#e7f1ea] px-6 text-sm font-bold text-[#172720] shadow-md transition-all hover:bg-white"
          >
            {isRunning ? (
              <>
                <Pause className="size-4" />
                <span>Jeda Sebentar</span>
              </>
            ) : (
              <>
                <Play className="size-4" />
                <span>
                  {secondsLeft < totalSeconds ? "Lanjutkan Fokus" : "Mulai Fokus"}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetTimer}
            title="Ulangi timer"
            className="inline-flex size-12 cursor-pointer items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#dbe8e0] transition-colors hover:bg-white/20"
          >
            <RotateCcw className="size-4" />
            <span className="sr-only">Ulangi timer</span>
          </button>

          <button
            type="button"
            onClick={handleFinishEarly}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border border-[#9fc3ad]/35 bg-[#4c705c]/45 px-4 text-xs font-semibold text-[#e7f1ea] transition-colors hover:bg-[#4c705c]/70"
          >
            <CheckCircle2 className="size-4" />
            <span>Selesai &amp; Catat</span>
          </button>
        </div>

        {selectedTask ? (
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-[#bcd3c5] select-none">
            <input
              type="checkbox"
              checked={markTaskDoneOnFinish}
              onChange={(e) => setMarkTaskDoneOnFinish(e.target.checked)}
              className="size-3.5 rounded accent-[#9fc3ad]"
            />
            <span>Tandai &ldquo;{selectedTask.title}&rdquo; selesai saat dicatat</span>
          </label>
        ) : null}
      </div>

      {/* Suara Ambient Web Audio */}
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-white/12 bg-white/6 p-4 backdrop-blur-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#b8d4c2]">
              {ambientSound === "none" ? (
                <VolumeX className="size-4" />
              ) : (
                <Volume2 className="size-4" />
              )}
              <span>Suara Ambient:</span>
            </span>

            {AMBIENT_SOUNDS.map((sound) => (
              <button
                key={sound.id}
                type="button"
                onClick={() => handleSelectAmbient(sound.id)}
                className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  ambientSound === sound.id
                    ? "bg-[#e7f1ea] text-[#172720]"
                    : "bg-white/8 text-[#c8dcd0] hover:bg-white/18"
                }`}
              >
                {sound.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="ambient-volume"
              className="text-[11px] font-medium text-[#9cb6a7]"
            >
              Vol
            </label>
            <input
              id="ambient-volume"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-24 accent-[#9fc3ad]"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-7">
      {!isFullscreenSanctuary ? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
              Mode Fokus Mendalam &amp; Timer Somatik
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink">
              Kerjakan satu hal dengan tenang, ditemani jeda pemulihan.
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSomaticReason("break");
                setSomaticOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sage/25 bg-sage-tint px-4 py-2.5 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df]"
            >
              <Wind className="size-4" />
              <span>Coba Panduan Napas &amp; Mata 60d</span>
            </button>
            <Link
              href="/workspace"
              className="inline-flex items-center rounded-xl border border-linen bg-surface px-4 py-2.5 text-xs font-semibold text-ink-soft hover:bg-oat hover:text-ink"
            >
              Kembali ke Perencana
            </Link>
          </div>
        </div>
      ) : null}

      {sessionNotice && !isFullscreenSanctuary ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/25 bg-sage-tint px-5 py-3.5 text-sm font-medium text-sage-deep"
        >
          <span>{sessionNotice}</span>
          <Link
            href="/workspace/analytics"
            className="text-xs font-bold underline underline-offset-4"
          >
            Lihat di Analitik →
          </Link>
        </div>
      ) : null}

      {sanctuaryContent}

      <SomaticGuideOverlay
        open={somaticOpen}
        reason={somaticReason}
        durationSeconds={60}
        onComplete={handleSomaticComplete}
        onClose={() => setSomaticOpen(false)}
      />
    </div>
  );
}
