"use client";

import {
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Eye,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { EnergyRhythmBars } from "@/components/brand/energy-rhythm-bars";
import { APPLE_EASE, APPLE_SPRING } from "@/components/motion/motion-config";
import {
  buildAdaptivePlan,
  type CognitiveLoadLevel,
  type PlannerTaskItem,
} from "@/lib/planner-engine";

const ENERGY_LEVELS = [
  { level: 1, label: "Lelah" },
  { level: 2, label: "Rendah" },
  { level: 3, label: "Stabil" },
  { level: 4, label: "Jernih" },
  { level: 5, label: "Prima" },
] as const;

const LOAD_STYLES: Record<
  CognitiveLoadLevel,
  {
    label: string;
    shortLabel: string;
    dotClass: string;
    activeClass: string;
  }
> = {
  LOW: {
    label: "Beban ringan",
    shortLabel: "Ringan",
    dotClass: "bg-sage",
    activeClass: "border-sage bg-sage text-white",
  },
  MEDIUM: {
    label: "Beban sedang",
    shortLabel: "Sedang",
    dotClass: "bg-amber-warm",
    activeClass: "border-amber-warm bg-amber-warm text-white",
  },
  HIGH: {
    label: "Beban berat",
    shortLabel: "Berat",
    dotClass: "bg-terracotta",
    activeClass: "border-terracotta bg-terracotta text-white",
  },
};

export function EnergyPlannerWorkspace() {
  const [tasks, setTasks] = useState<PlannerTaskItem[]>([]);
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [energyNote, setEnergyNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingEnergy, setSavingEnergy] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [cognitiveLoad, setCognitiveLoad] =
    useState<CognitiveLoadLevel>("MEDIUM");
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(25);

  const loadPlannerData = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat data perencana");
      const data = (await res.json()) as {
        tasks: PlannerTaskItem[];
        currentEnergy: number;
      };
      setTasks(data.tasks);
      setEnergyLevel(data.currentEnergy ?? 3);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Tidak dapat memuat perencana",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchInitial() {
      try {
        const res = await fetch("/api/tasks", { cache: "no-store" });
        if (!res.ok) throw new Error("Gagal memuat data perencana");
        const data = (await res.json()) as {
          tasks: PlannerTaskItem[];
          currentEnergy: number;
        };
        if (active) {
          setTasks(data.tasks);
          setEnergyLevel(data.currentEnergy ?? 3);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Tidak dapat memuat perencana",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
        return;
      }
      if (
        e.key.toLowerCase() === "n" &&
        !drawerOpen &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName.toLowerCase();
        if (
          tag !== "input" &&
          tag !== "textarea" &&
          tag !== "select" &&
          !target?.isContentEditable
        ) {
          e.preventDefault();
          setDrawerOpen(true);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  const plan = useMemo(
    () => buildAdaptivePlan(tasks, energyLevel),
    [tasks, energyLevel],
  );

  const completedTasks = useMemo(
    () => tasks.filter((t) => t.status === "COMPLETED"),
    [tasks],
  );

  async function handleSelectEnergy(level: number) {
    const previous = energyLevel;
    setEnergyLevel(level);
    setSavingEnergy(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await fetch("/api/energy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          note: energyNote.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan cek energi");
      setEnergyNote("");
      setFeedback(
        `Energi diperbarui ke ${level}/5 — antrean dan jeda disesuaikan`,
      );
    } catch (err) {
      setEnergyLevel(previous);
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui energi",
      );
    } finally {
      setSavingEnergy(false);
    }
  }

  async function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError("Masukkan judul tugas minimal 2 karakter");
      return;
    }

    setAddingTask(true);
    setError(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          notes: notes.trim() || undefined,
          cognitiveLoad,
          estimatedMinutes,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        task?: PlannerTaskItem;
        error?: string;
      } | null;

      if (!res.ok || !data?.task) {
        throw new Error(data?.error || "Gagal menambahkan tugas");
      }

      setTasks((prev) => [data.task!, ...prev]);
      setTitle("");
      setNotes("");
      setDrawerOpen(false);
      setFeedback("Tugas ditambahkan sesuai kapasitas energimu");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah tugas");
    } finally {
      setAddingTask(false);
    }
  }

  async function handleToggleComplete(task: PlannerTaskItem) {
    const nextStatus = task.status === "COMPLETED" ? "TODO" : "COMPLETED";
    setError(null);
    setFeedback(null);
    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, status: nextStatus } : item,
      ),
    );
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error("Gagal mengubah status tugas");
      setFeedback(
        nextStatus === "COMPLETED"
          ? "Tugas ditandai selesai"
          : "Tugas dikembalikan ke antrean",
      );
    } catch (err) {
      void loadPlannerData();
      setError(
        err instanceof Error ? err.message : "Gagal mengubah status tugas",
      );
    }
  }

  async function handleDeleteTask(taskId: string) {
    setError(null);
    setFeedback(null);
    setTasks((prev) => prev.filter((item) => item.id !== taskId));
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus tugas");
      setFeedback("Tugas dihapus dari antrean");
    } catch (err) {
      void loadPlannerData();
      setError(err instanceof Error ? err.message : "Gagal menghapus tugas");
    }
  }

  async function handleSeedSample() {
    setSeeding(true);
    setError(null);
    try {
      const res = await fetch("/api/demo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: false }),
      });
      if (!res.ok) throw new Error("Gagal memuat data sampel");
      await loadPlannerData();
      setFeedback("Data sampel 7 hari berhasil dimuat");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data sampel",
      );
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-5 sm:gap-6">
        <div className="h-14 w-64 rounded-xl bg-subtle" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((k) => (
            <div key={k} className="calm-card h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="calm-card h-96 rounded-2xl lg:col-span-8" />
          <div className="calm-card h-64 rounded-2xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  const taskCount = plan.blocks.filter((b) => b.kind === "TASK").length;
  const breakCount = plan.blocks.filter((b) => b.kind === "BREAK").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen pb-5">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
            Perencana hari ini
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Urutan tugas dan jeda otomatis mengikuti energimu
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-3">
          {tasks.length === 0 ? (
            <button
              type="button"
              onClick={handleSeedSample}
              disabled={seeding}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[10px] border border-linen-strong bg-surface px-3 text-center text-xs font-medium text-ink transition-colors duration-150 hover:bg-subtle disabled:opacity-60 sm:h-10 sm:flex-none sm:px-4 sm:text-sm"
            >
              {seeding ? "Memuat sampel…" : "Muat data 7 hari"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-sage px-3 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:h-10 sm:flex-none sm:px-4"
          >
            <Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />
            <span>Tambah tugas</span>
            <kbd className="hidden rounded border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[11px] leading-none text-white/85 sm:inline-flex">
              N
            </kbd>
          </button>
        </div>
      </div>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-4 rounded-xl border border-sage/20 bg-sage-tint px-4 py-3 text-sm text-sage-deep"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-xs font-medium underline underline-offset-4 opacity-80 hover:opacity-100"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-terracotta/25 bg-terracotta-tint px-4 py-3 text-sm text-terracotta"
        >
          {error}
        </div>
      ) : null}

      {/* Energy Check-In Panel with Apple Spring Segmented Selector */}
      <section className="calm-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-col gap-5 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5">
              <EnergyRhythmBars level={plan.profile.level} />
              <span className="text-xs text-ink-muted">
                Energi mental saat ini
              </span>
              {savingEnergy ? (
                <span className="text-xs text-sage">Menyimpan…</span>
              ) : null}
            </div>
            <h2 className="mt-2 text-xl leading-snug font-medium text-ink tabular-nums">
              {plan.profile.level}/5 — {plan.profile.label}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {plan.profile.summary}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 lg:w-auto lg:min-w-[360px]">
            <div
              role="radiogroup"
              aria-label="Pilih tingkat energi mental dari 1 sampai 5"
              className="grid grid-cols-5 gap-1 rounded-xl bg-subtle p-1"
            >
              {ENERGY_LEVELS.map((item) => {
                const isSelected = energyLevel === item.level;
                const toneActive =
                  item.level <= 2
                    ? "bg-terracotta"
                    : item.level === 3
                      ? "bg-amber-warm"
                      : "bg-sage";

                return (
                  <button
                    key={item.level}
                    id={`planner-energy-${item.level}`}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleSelectEnergy(item.level)}
                    onKeyDown={(event) => {
                      if (
                        !["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(
                          event.key,
                        )
                      ) {
                        return;
                      }
                      event.preventDefault();
                      const direction =
                        event.key === "ArrowLeft" || event.key === "ArrowUp"
                          ? -1
                          : 1;
                      const nextLevel =
                        ((item.level - 1 + direction + ENERGY_LEVELS.length) %
                          ENERGY_LEVELS.length) +
                        1;
                      void handleSelectEnergy(nextLevel);
                      window.requestAnimationFrame(() => {
                        document
                          .getElementById(`planner-energy-${nextLevel}`)
                          ?.focus();
                      });
                    }}
                    className={`relative flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-lg px-2 py-2 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                      isSelected ? "text-white" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="planner-energy-pill"
                        transition={APPLE_SPRING}
                        className={`absolute inset-0 rounded-lg shadow-[0_1px_3px_rgba(20,38,29,0.14)] ${toneActive}`}
                      />
                    ) : null}
                    <span className="relative z-10 font-mono text-sm font-medium tabular-nums">
                      {item.level}
                    </span>
                    <span className="relative z-10 mt-0.5 text-xs">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <label htmlFor="energy-note" className="sr-only">
              Catatan energi (opsional)
            </label>
            <input
              id="energy-note"
              type="text"
              value={energyNote}
              onChange={(e) => setEnergyNote(e.target.value)}
              placeholder="Catatan energi (opsional)"
              className="h-10 w-full rounded-[10px] border border-linen bg-canvas px-3 text-sm text-ink placeholder:text-xs placeholder:text-ink-muted/70 focus:border-sage focus:bg-surface focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 4 Pure-Number Stat Cards */}
      <section
        aria-label="Ringkasan jadwal adaptif"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <div className="calm-card rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">Ritme jeda wajib</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {plan.profile.breakIntervalMinutes} mnt
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            Interval fokus sebelum istirahat
          </p>
        </div>

        <div className="calm-card rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">Rencana fokus</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {plan.totalPlannedFocusMinutes} mnt
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {taskCount} tugas aktif di antrean
          </p>
        </div>

        <div className="calm-card rounded-xl p-4 sm:p-5">
          <p className="text-xs text-ink-muted">Jeda pemulihan</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-sage tabular-nums">
            {plan.totalPlannedBreakMinutes} mnt
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {breakCount} sesi jeda tersisip
          </p>
        </div>

        <a
          href="#pelindung-burnout"
          className="calm-card block rounded-xl p-4 transition-colors duration-150 hover:bg-subtle/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:p-5"
        >
          <p className="text-xs text-ink-muted">Tugas berat diparkir</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-terracotta tabular-nums">
            {plan.deferredHighLoad.length}
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {plan.deferredHighLoad.length > 0
              ? "Dilindungi hingga energi ≥ 4/5"
              : "Semua tugas siap dikerjakan"}
          </p>
        </a>
      </section>

      {/* Main Split: Gliding Adaptive Queue (8 cols) + Bounded Right Rail (4 cols) */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="calm-card min-w-0 overflow-hidden rounded-2xl lg:col-span-8">
          <div className="flex items-center justify-between gap-3 border-b border-linen px-4 py-4 sm:gap-4 sm:px-6">
            <div>
              <h2 className="text-base font-medium text-ink">
                Antrean fokus adaptif
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Prioritas untuk energi {plan.profile.level}/5
              </p>
            </div>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {taskCount} tugas · {breakCount} jeda
            </span>
          </div>

          {plan.blocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <CheckCircle2
                aria-hidden="true"
                className="size-6 text-sage"
                strokeWidth={1.5}
              />
              <p className="text-base font-medium text-ink">
                Antrean aktif sudah bersih
              </p>
              <p className="max-w-sm text-sm text-ink-muted">
                Tekan N untuk menambah tugas baru atau muat data sampel 7 hari
              </p>
            </div>
          ) : (
            <div className="serene-scroll max-h-[540px] divide-y divide-linen overflow-y-auto overscroll-contain">
              {plan.blocks.map((block) => {
                if (block.kind === "BREAK") {
                  const BreakIcon =
                    block.breakType === "eye_rest"
                      ? Eye
                      : block.breakType === "stretch"
                        ? Coffee
                        : Wind;
                  return (
                    <motion.div
                      key={block.id}
                      layout
                      transition={APPLE_SPRING}
                      className="flex flex-col justify-between gap-3 bg-sage-tint/60 px-4 py-4 sm:flex-row sm:items-center sm:px-6"
                    >
                      <div className="flex items-center gap-3">
                        <BreakIcon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-sage"
                          strokeWidth={1.5}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-sage-deep">
                            {block.title}
                          </span>
                          <span className="font-mono text-xs text-sage tabular-nums">
                            {block.durationMinutes} mnt
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/workspace/focus?mode=break&minutes=${block.durationMinutes}`}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-sage/25 bg-surface px-3.5 text-xs font-medium text-sage-deep transition-colors duration-150 hover:bg-sage hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                      >
                        <Wind aria-hidden="true" className="size-4" strokeWidth={1.5} />
                        <span>Mulai jeda</span>
                      </Link>
                    </motion.div>
                  );
                }

                const { task } = block;
                const loadMeta = LOAD_STYLES[task.cognitiveLoad];
                const isTopPriority = block.priorityRank === 1;

                return (
                  <motion.article
                    key={task.id}
                    layout
                    transition={APPLE_SPRING}
                    title={block.rationale}
                    className={`flex flex-col justify-between gap-4 px-4 py-4 transition-colors duration-150 sm:flex-row sm:items-center sm:px-6 ${
                      isTopPriority
                        ? "bg-canvas/70 hover:bg-subtle/60"
                        : "hover:bg-canvas/55"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(task)}
                        aria-label={`Tandai ${task.title} selesai`}
                        className="mt-0.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-linen-strong bg-surface text-transparent transition-colors duration-150 hover:border-sage hover:bg-sage-tint hover:text-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                      >
                        <Check aria-hidden="true" className="size-4" strokeWidth={2} />
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-mono text-xs text-ink-muted tabular-nums">
                            #{block.priorityRank}
                          </span>
                          <h3 className="text-sm font-medium text-ink">
                            {task.title}
                          </h3>
                        </div>

                        {task.notes ? (
                          <p className="mt-1 line-clamp-1 text-[13px] text-ink-soft">
                            {task.notes}
                          </p>
                        ) : null}

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5 text-ink-soft">
                            <span
                              aria-hidden="true"
                              className={`size-1.5 rounded-full ${loadMeta.dotClass}`}
                            />
                            {loadMeta.label}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Clock aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                            {task.estimatedMinutes} mnt
                          </span>
                          {task.isMicroAction ? (
                            <span className="font-medium text-sage">
                              Aksi mikro CBT
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                      <Link
                        href={`/workspace/focus?taskId=${encodeURIComponent(task.id)}&minutes=${task.estimatedMinutes}`}
                        className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                          isTopPriority
                            ? "bg-sage text-white hover:bg-sage-deep"
                            : "border border-linen-strong bg-surface text-ink-soft hover:bg-subtle hover:text-ink"
                        }`}
                      >
                        <Play aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                        <span>Fokus</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label={`Hapus ${task.title}`}
                        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-terracotta-tint hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
                      >
                        <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Rail: Bounded Parked Tasks + Bounded Completed Today */}
        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-8 lg:col-span-4">
          <section
            id="pelindung-burnout"
            className="calm-card min-w-0 overflow-hidden rounded-2xl"
          >
            <div className="flex min-w-0 items-start gap-3 border-b border-linen px-4 py-4 sm:px-5">
              {plan.deferredHighLoad.length > 0 ? (
                <ShieldAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-terracotta"
                  strokeWidth={1.5}
                />
              ) : (
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-sage"
                  strokeWidth={1.5}
                />
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-medium text-ink">
                  Tugas berat diparkir ({plan.deferredHighLoad.length})
                </h2>
                <p className="mt-0.5 break-words text-xs leading-relaxed text-ink-muted">
                  {plan.deferredHighLoad.length > 0
                    ? `Ditepikan saat energi ${plan.profile.level}/5 agar fokus tidak terkuras`
                    : "Tidak ada tugas berat yang diparkir saat ini"}
                </p>
              </div>
            </div>

            {plan.deferredHighLoad.length > 0 ? (
              <div className="serene-scroll max-h-[260px] divide-y divide-linen overflow-y-auto overscroll-contain">
                {plan.deferredHighLoad.map((task) => (
                  <div key={task.id} className="px-4 py-4 sm:px-5">
                    <p className="break-words text-sm font-medium leading-snug text-ink">
                      {task.title}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted tabular-nums">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-terracotta"
                        />
                        {task.estimatedMinutes} mnt
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/workspace/focus?taskId=${encodeURIComponent(task.id)}&minutes=${task.estimatedMinutes}`}
                          className="inline-flex h-8 items-center rounded-lg border border-linen-strong bg-surface px-3 text-xs font-medium text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink"
                        >
                          Kerjakan
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Hapus ${task.title}`}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-terracotta-tint hover:text-terracotta"
                        >
                          <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          {completedTasks.length > 0 ? (
            <section className="calm-card overflow-hidden rounded-2xl">
              <div className="border-b border-linen px-5 py-3.5">
                <h3 className="text-xs font-medium text-ink-muted">
                  Selesai hari ini ({completedTasks.length})
                </h3>
              </div>
              <ul className="serene-scroll max-h-[200px] divide-y divide-linen overflow-y-auto overscroll-contain">
                {completedTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(task)}
                      className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] bg-sage text-white">
                        <Check aria-hidden="true" className="size-3" strokeWidth={2} />
                      </span>
                      <span className="truncate text-sm text-ink-muted line-through">
                        {task.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task.id)}
                      aria-label={`Hapus ${task.title}`}
                      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-terracotta-tint hover:text-terracotta"
                    >
                      <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.5} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>

      {/* Apple Spring Sheet Slide-Over Drawer: Tambah Tugas */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex justify-end bg-ink/25 backdrop-blur-[3px]"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Tambah tugas baru"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: APPLE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between border-l border-linen bg-surface shadow-[0_12px_36px_rgba(20,38,29,0.16)]"
            >
              <div className="flex items-center justify-between border-b border-linen px-6 py-4">
                <div>
                  <h2 className="text-base font-medium text-ink">
                    Tambah tugas baru
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Urutan menyesuaikan energimu ({energyLevel}/5)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup panel"
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-ink-muted transition-colors duration-150 hover:bg-subtle hover:text-ink"
                >
                  <kbd className="keycap">Esc</kbd>
                  <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </button>
              </div>

              <form
                onSubmit={handleAddTask}
                className="flex flex-1 flex-col justify-between overflow-y-auto p-6"
              >
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="task-title"
                      className="text-sm font-medium text-ink"
                    >
                      Judul tugas
                    </label>
                    <input
                      id="task-title"
                      type="text"
                      required
                      autoFocus
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Susun kerangka presentasi"
                      className="h-11 rounded-[10px] border border-linen-strong bg-canvas px-3.5 text-sm text-ink placeholder:text-xs placeholder:text-ink-muted/65 focus:border-sage focus:bg-surface focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-medium text-ink">
                      Beban kognitif
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(["LOW", "MEDIUM", "HIGH"] as const).map((load) => {
                        const active = cognitiveLoad === load;
                        return (
                          <button
                            key={load}
                            type="button"
                            onClick={() => setCognitiveLoad(load)}
                            className={`h-10 cursor-pointer rounded-[10px] border text-sm font-medium transition-colors duration-150 ${
                              active
                                ? LOAD_STYLES[load].activeClass
                                : "border-linen bg-canvas text-ink-soft hover:bg-subtle hover:text-ink"
                            }`}
                          >
                            {LOAD_STYLES[load].shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-sm font-medium text-ink">
                      <span>Perkiraan durasi</span>
                      <span className="font-mono text-xs text-sage tabular-nums">
                        {estimatedMinutes} mnt
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {[10, 15, 25, 35, 45, 60].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setEstimatedMinutes(mins)}
                          className={`h-10 cursor-pointer rounded-[10px] border font-mono text-xs font-medium tabular-nums transition-colors duration-150 ${
                            estimatedMinutes === mins
                              ? "border-sage bg-sage text-white"
                              : "border-linen bg-canvas text-ink-soft hover:bg-subtle hover:text-ink"
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="task-notes"
                      className="text-sm font-medium text-ink"
                    >
                      Catatan{" "}
                      <span className="font-normal text-ink-muted">
                        (opsional)
                      </span>
                    </label>
                    <textarea
                      id="task-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Langkah kecil pertama atau konteks singkat"
                      className="rounded-[10px] border border-linen-strong bg-canvas px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-xs placeholder:text-ink-muted/65 focus:border-sage focus:bg-surface focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 border-t border-linen pt-4">
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex h-10 cursor-pointer items-center rounded-[10px] border border-linen-strong bg-surface px-4 text-sm font-medium text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={addingTask}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-sage px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep disabled:opacity-60"
                  >
                    <Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />
                    <span>
                      {addingTask ? "Menjadwalkan…" : "Tambah ke antrean"}
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
