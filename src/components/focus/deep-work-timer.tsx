"use client";

import {
  CheckCircle2,
  ChevronDown,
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
  { label: "1m", minutes: 1 },
  { label: "15m", minutes: 15 },
  { label: "25m", minutes: 25 },
  { label: "35m", minutes: 35 },
  { label: "45m", minutes: 45 },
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
        // non-blocking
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
              ? `Sesi fokus (${Math.max(1, Math.round(payload.actualSecs / 60))} mnt) tercatat ke analitik`
              : "Jeda pemulihan somatik tercatat ke rasio istirahat",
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
    function onKeyDown(e: KeyboardEvent) {
      if (somaticOpen) return;
      if (e.key === "Escape" && isFullscreenSanctuary) {
        setIsFullscreenSanctuary(false);
        return;
      }
      if (e.code === "Space") {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName.toLowerCase();
        if (
          tag !== "input" &&
          tag !== "textarea" &&
          tag !== "select" &&
          tag !== "button" &&
          tag !== "a"
        ) {
          e.preventDefault();
          setIsRunning((prev) => !prev);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreenSanctuary, somaticOpen]);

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
      className={`sanctuary-backdrop relative flex flex-col justify-between overflow-hidden text-[#ebf2ed] ${
        isFullscreenSanctuary
          ? "fixed inset-0 z-40 min-h-dvh rounded-none"
          : "min-h-[min(42rem,calc(100dvh-12rem))] rounded-2xl border border-[rgba(235,242,237,0.1)] sm:min-h-[42rem]"
      }`}
    >
      {/* Top Bar */}
      <div className="flex shrink-0 flex-col gap-3 border-b border-[rgba(235,242,237,0.08)] bg-[#17241e] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 w-full items-center gap-3 sm:w-auto sm:flex-1 sm:gap-4">
          {isFullscreenSanctuary ? <SerevaLogo inverted /> : null}
          <div className="relative min-w-0 w-full sm:w-auto sm:flex-1 sm:max-w-md">
            <label htmlFor="focus-task-select" className="sr-only">
              Pilih tugas fokus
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
              className="block h-10 w-full min-w-0 max-w-full appearance-none truncate rounded-lg border border-[rgba(235,242,237,0.12)] bg-[#1f3028] py-2 pl-3 pr-9 text-sm text-[#ebf2ed] focus:border-[#52c78e] focus:outline-none sm:h-9"
            >
              <option value="" className="bg-[#17241e] text-[#ebf2ed]">
                Sesi fokus bebas (tanpa tugas tertaut)
              </option>
              {tasks.map((task) => (
                <option
                  key={task.id}
                  value={task.id}
                  className="bg-[#17241e] text-[#ebf2ed]"
                >
                  [{LOAD_LABEL[task.cognitiveLoad]}] {task.title} (
                  {task.estimatedMinutes} mnt)
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#9cb2a6]"
              strokeWidth={1.5}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOverwhelmedTrigger}
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#e5484d]/30 bg-[#e5484d]/15 px-3 text-xs font-medium text-[#f5b4b6] transition-colors duration-150 hover:bg-[#e5484d]/25 sm:h-9 sm:flex-none"
          >
            <HeartPulse aria-hidden="true" className="size-4" strokeWidth={1.5} />
            <span>Lagi kewalahan</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreenSanctuary((prev) => !prev)}
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[rgba(235,242,237,0.12)] bg-[#1f3028] px-3 text-xs font-medium text-[#ebf2ed] transition-colors duration-150 hover:bg-[#283e34] sm:h-9 sm:flex-none"
          >
            {isFullscreenSanctuary ? (
              <>
                <Minimize aria-hidden="true" className="size-4" strokeWidth={1.5} />
                <span>Keluar</span>
                <kbd className="keycap-dark">Esc</kbd>
              </>
            ) : (
              <>
                <Expand aria-hidden="true" className="size-4" strokeWidth={1.5} />
                <span>Layar penuh</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Center Stage — fits cleanly in one desktop viewport */}
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-6 text-center sm:px-6 sm:py-10">
        <div className="relative flex size-52 shrink-0 items-center justify-center sm:size-60 md:size-64">
          <svg viewBox="0 0 260 260" className="size-full" aria-hidden="true">
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke="rgba(235, 242, 237, 0.09)"
              strokeWidth="2.5"
            />
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              stroke="#52c78e"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              transform="rotate(-90 130 130)"
              style={{ transition: "stroke-dashoffset 0.5s linear" }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
            <span
              role="timer"
              aria-label={`Waktu tersisa ${formatClock(secondsLeft)}`}
              aria-live="off"
              className="font-mono text-5xl font-normal tracking-tight text-[#ebf2ed] tabular-nums sm:text-[52px]"
            >
              {formatClock(secondsLeft)}
            </span>
            <span className="mt-2 text-xs text-[#9cb2a6]">
              {isRunning
                ? "Sesi fokus berjalan"
                : secondsLeft === 0
                  ? "Sesi selesai, waktunya jeda"
                  : selectedTask
                    ? `Beban ${LOAD_LABEL[selectedTask.cognitiveLoad].toLowerCase()}`
                    : "Siap dimulai"}
            </span>
          </div>
        </div>

        <div className="mt-5 grid w-full max-w-sm grid-cols-[3rem_minmax(0,1fr)] gap-2 sm:mt-7 sm:flex sm:w-auto sm:max-w-none sm:items-center sm:justify-center sm:gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="col-span-2 inline-flex h-12 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#ebf2ed] px-5 text-sm font-medium text-[#111c17] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebf2ed] sm:order-1 sm:h-11 sm:w-auto sm:min-w-44 sm:px-5"
          >
            {isRunning ? (
              <>
                <Pause aria-hidden="true" className="size-4" strokeWidth={1.5} />
                <span>Jeda</span>
              </>
            ) : (
              <>
                <Play aria-hidden="true" className="size-4" strokeWidth={1.5} />
                <span>
                  {secondsLeft < totalSeconds ? "Lanjutkan" : "Mulai fokus"}
                </span>
              </>
            )}
            <kbd className="hidden rounded border border-[#111c17]/20 bg-[#111c17]/8 px-1.5 py-0.5 font-mono text-[11px] leading-none text-[#111c17]/70 sm:inline-flex">
              Space
            </kbd>
          </button>

          <button
            type="button"
            onClick={handleResetTimer}
            aria-label="Ulangi timer"
            title="Ulangi timer"
            className="col-start-1 row-start-2 inline-flex size-12 cursor-pointer items-center justify-center rounded-[10px] border border-[rgba(235,242,237,0.12)] bg-[#1f3028] text-[#ebf2ed] transition-colors duration-150 hover:bg-[#283e34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebf2ed] sm:order-2 sm:size-11"
          >
            <RotateCcw aria-hidden="true" className="size-4" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={handleFinishEarly}
            className="col-start-2 row-start-2 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[rgba(235,242,237,0.12)] bg-[#1f3028] px-2 text-xs font-medium text-[#ebf2ed] transition-colors duration-150 hover:bg-[#283e34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebf2ed] sm:order-3 sm:h-11 sm:px-4 sm:text-sm"
          >
            <CheckCircle2
              aria-hidden="true"
              className="size-4 text-[#52c78e]"
              strokeWidth={1.5}
            />
            <span>Selesai &amp; catat</span>
          </button>
        </div>

        {selectedTask ? (
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-xs text-[#9cb2a6] select-none">
            <input
              type="checkbox"
              checked={markTaskDoneOnFinish}
              onChange={(e) => setMarkTaskDoneOnFinish(e.target.checked)}
              className="size-4 rounded accent-[#52c78e]"
            />
            <span>
              Tandai &ldquo;{selectedTask.title}&rdquo; selesai saat dicatat
            </span>
          </label>
        ) : null}
      </div>

      {/* Bottom Dock */}
      <div className="flex flex-col justify-between gap-3 border-t border-[rgba(235,242,237,0.08)] bg-[#17241e] px-4 py-3 sm:px-6 sm:py-3.5 lg:flex-row lg:items-center">
        <div role="group" aria-label="Pilih durasi fokus" className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-xs text-[#82998d]">Durasi</span>
          {DURATION_PRESETS.map((preset) => (
            <button
              key={preset.minutes}
              type="button"
              onClick={() => handleSelectDuration(preset.minutes)}
              aria-pressed={plannedMinutes === preset.minutes}
              className={`h-10 cursor-pointer rounded-lg border px-3 font-mono text-xs tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebf2ed] sm:h-8 ${
                plannedMinutes === preset.minutes
                  ? "border-[rgba(235,242,237,0.22)] bg-[#24382f] font-medium text-[#ebf2ed]"
                  : "border-transparent text-[#9cb2a6] hover:bg-[#1f3028] hover:text-[#ebf2ed]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <div role="group" aria-label="Pilih suara ambient" className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex shrink-0 items-center gap-1.5 text-xs text-[#82998d]">
              {ambientSound === "none" ? (
                <VolumeX aria-hidden="true" className="size-4" strokeWidth={1.5} />
              ) : (
                <Volume2 aria-hidden="true" className="size-4 text-[#52c78e]" strokeWidth={1.5} />
              )}
              <span>Suara</span>
            </span>

            {AMBIENT_SOUNDS.map((sound) => (
              <button
                key={sound.id}
                type="button"
                onClick={() => handleSelectAmbient(sound.id)}
                aria-pressed={ambientSound === sound.id}
                className={`h-10 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebf2ed] sm:h-8 ${
                  ambientSound === sound.id
                    ? "bg-[#ebf2ed] text-[#111c17]"
                    : "text-[#9cb2a6] hover:bg-[#1f3028] hover:text-[#ebf2ed]"
                }`}
              >
                {sound.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 border-t border-[rgba(235,242,237,0.1)] pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
            <label htmlFor="ambient-volume" className="text-xs text-[#82998d]">
              Volume
            </label>
            <input
              id="ambient-volume"
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-20 accent-[#52c78e]"
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      {!isFullscreenSanctuary ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen pb-5">
          <div>
            <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
              Mode fokus mendalam
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Kerjakan satu tugas dengan suara ambient dan jeda somatik
            </p>
          </div>
        </div>
      ) : null}

      {sessionNotice && !isFullscreenSanctuary ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage/20 bg-sage-tint px-4 py-3 text-sm text-sage-deep"
        >
          <span>{sessionNotice}</span>
          <Link
            href="/workspace/analytics"
            className="text-xs font-medium underline underline-offset-4"
          >
            Lihat di analitik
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
