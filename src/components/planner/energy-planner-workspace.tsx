"use client";

import {
  Battery,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Eye,
  Play,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  buildAdaptivePlan,
  type CognitiveLoadLevel,
  type PlannerTaskItem,
} from "@/lib/planner-engine";

const ENERGY_LEVELS = [
  { level: 1, label: "Lelah", short: "1", icon: BatteryWarning },
  { level: 2, label: "Rendah", short: "2", icon: BatteryLow },
  { level: 3, label: "Stabil", short: "3", icon: BatteryMedium },
  { level: 4, label: "Jernih", short: "4", icon: Battery },
  { level: 5, label: "Prima", short: "5", icon: BatteryFull },
] as const;

const LOAD_STYLES: Record<
  CognitiveLoadLevel,
  { label: string; shortLabel: string; badgeClass: string; activeClass: string }
> = {
  LOW: {
    label: "Beban Ringan",
    shortLabel: "Ringan",
    badgeClass: "bg-sage-tint text-sage-deep",
    activeClass: "border-sage bg-sage text-white shadow-xs",
  },
  MEDIUM: {
    label: "Beban Sedang",
    shortLabel: "Sedang",
    badgeClass: "bg-amber-tint text-amber-warm",
    activeClass: "border-amber-warm bg-amber-warm text-white shadow-xs",
  },
  HIGH: {
    label: "Beban Berat",
    shortLabel: "Berat",
    badgeClass: "bg-terracotta-tint text-terracotta",
    activeClass: "border-terracotta bg-terracotta text-white shadow-xs",
  },
};

export function EnergyPlannerWorkspace() {
  const [tasks, setTasks] = useState<PlannerTaskItem[]>([]);
  const [energyLevel, setEnergyLevel] = useState<number>(3);
  const [energyNote, setEnergyNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingEnergy, setSavingEnergy] = useState(false);
  const [addingTask, setAddingTask] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [cognitiveLoad, setCognitiveLoad] =
    useState<CognitiveLoadLevel>("MEDIUM");
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(25);
  const [dueDate, setDueDate] = useState("");

  const loadPlannerData = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat data perencana.");
      const data = (await res.json()) as {
        tasks: PlannerTaskItem[];
        currentEnergy: number;
      };
      setTasks(data.tasks);
      setEnergyLevel(data.currentEnergy ?? 3);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Tidak dapat memuat perencana.",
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
        if (!res.ok) throw new Error("Gagal memuat data perencana.");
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
              : "Tidak dapat memuat perencana.",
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
      if (!res.ok) throw new Error("Gagal menyimpan cek energi.");
      setEnergyNote("");
      setFeedback(
        `Energi diperbarui ke ${level}/5 — urutan tugas dan jeda istirahat langsung disesuaikan.`,
      );
    } catch (err) {
      setEnergyLevel(previous);
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui energi.",
      );
    } finally {
      setSavingEnergy(false);
    }
  }

  async function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError("Masukkan judul tugas minimal 2 karakter.");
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
          dueDate: dueDate || null,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        task?: PlannerTaskItem;
        error?: string;
      } | null;

      if (!res.ok || !data?.task) {
        throw new Error(data?.error || "Gagal menambahkan tugas.");
      }

      setTasks((prev) => [data.task!, ...prev]);
      setTitle("");
      setNotes("");
      setDueDate("");
      setFeedback(
        "Tugas ditambahkan dan disusun otomatis mengikuti tingkat energimu saat ini.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah tugas.");
    } finally {
      setAddingTask(false);
    }
  }

  async function handleToggleComplete(task: PlannerTaskItem) {
    const nextStatus = task.status === "COMPLETED" ? "TODO" : "COMPLETED";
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
      if (!res.ok) throw new Error("Gagal mengubah status tugas.");
    } catch {
      void loadPlannerData();
    }
  }

  async function handleDeleteTask(taskId: string) {
    setTasks((prev) => prev.filter((item) => item.id !== taskId));
    try {
      await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    } catch {
      void loadPlannerData();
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
      if (!res.ok) throw new Error("Gagal memuat data sampel.");
      await loadPlannerData();
      setFeedback("Data sampel 7 hari (tugas, energi, dan refleksi) berhasil dimuat.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data sampel.",
      );
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="calm-card h-48 animate-pulse rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="calm-card h-80 animate-pulse rounded-2xl lg:col-span-4" />
          <div className="calm-card h-80 animate-pulse rounded-2xl lg:col-span-8" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Rencanakan sesuai energimu.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {tasks.length === 0 ? (
            <button
              type="button"
              onClick={handleSeedSample}
              disabled={seeding}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sage/25 bg-sage-tint px-4 py-2.5 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df] disabled:opacity-60"
            >
              <Sparkles className="size-4" />
              <span>{seeding ? "Memuat sampel…" : "Muat Data Sampel 7 Hari"}</span>
            </button>
          ) : null}
          <Link
            href="/workspace/reframe"
            className="inline-flex items-center gap-2 rounded-xl border border-linen bg-surface px-4 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-oat hover:text-ink"
          >
            <Brain className="size-4 text-sage" />
            <span>Merasa Buntu? Refleksi CBT</span>
          </Link>
        </div>
      </div>

      {/* Notifikasi lembut */}
      {feedback ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-sage/20 bg-sage-tint/85 px-5 py-3.5 text-sm font-medium text-sage-deep"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="cursor-pointer text-xs underline opacity-75 hover:opacity-100"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-terracotta/25 bg-terracotta-tint px-5 py-3.5 text-sm font-medium text-terracotta"
        >
          {error}
        </div>
      ) : null}

      {/* Kartu Cek Energi */}
      <section className="calm-card p-5 sm:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                Energi hari ini
              </span>
              {savingEnergy ? (
                <span className="text-xs font-medium text-sage">
                  Menyimpan…
                </span>
              ) : null}
            </div>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-ink sm:text-[26px]">
              {plan.profile.level} / 5 — {plan.profile.label}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {plan.profile.summary}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div
              role="radiogroup"
              aria-label="Pilih tingkat energi mental dari 1 sampai 5"
              className="grid grid-cols-5 gap-2.5"
            >
              {ENERGY_LEVELS.map((item) => {
                const Icon = item.icon;
                const isSelected = energyLevel === item.level;
                const toneActive =
                  item.level <= 2
                    ? "border-terracotta bg-terracotta text-white shadow-[0_6px_16px_-6px_rgba(188,93,68,0.6)]"
                    : item.level === 3
                      ? "border-amber-warm bg-amber-warm text-white shadow-[0_6px_16px_-6px_rgba(194,133,56,0.55)]"
                      : "border-sage bg-sage text-white shadow-[0_6px_16px_-6px_rgba(76,112,92,0.55)]";

                return (
                  <button
                    key={item.level}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectEnergy(item.level)}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                      isSelected
                        ? toneActive
                        : "border-linen bg-canvas/75 text-ink-soft hover:border-sage/35 hover:bg-oat/80"
                    }`}
                  >
                    <Icon className="size-4" />
                    <span className="font-mono text-sm font-bold">
                      {item.short}
                    </span>
                    <span className="text-[11px] font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={energyNote}
              onChange={(e) => setEnergyNote(e.target.value)}
              placeholder="Catatan energi (opsional)"
              className="w-full rounded-xl border border-linen bg-canvas/70 px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-sage focus:bg-surface focus:outline-none"
            />
          </div>
        </div>

        {/* Ringkasan Jadwal Adaptif */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="calm-subcard rounded-2xl px-4 py-3">
            <p className="text-[11px] font-medium text-ink-muted">
              Ritme Jeda Wajib
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-ink">
              Tiap {plan.profile.breakIntervalMinutes} mnt
            </p>
          </div>
          <div className="calm-subcard rounded-2xl px-4 py-3">
            <p className="text-[11px] font-medium text-ink-muted">
              Rencana Fokus
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-ink">
              {plan.totalPlannedFocusMinutes} menit
            </p>
          </div>
          <div className="rounded-2xl border border-sage/15 bg-sage-tint/70 px-4 py-3">
            <p className="text-[11px] font-medium text-sage-deep">
              Jeda Pemulihan
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-sage-deep">
              {plan.totalPlannedBreakMinutes} menit
            </p>
          </div>
          <div className="calm-subcard rounded-2xl px-4 py-3">
            <p className="text-[11px] font-medium text-ink-muted">
              Tugas Berat Diparkir
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-ink">
              {plan.deferredHighLoad.length} tugas
            </p>
          </div>
        </div>
      </section>

      {/* Kolom Utama */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Kiri: Form Tambah Tugas */}
        <section className="calm-card p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Plus className="size-4 text-sage" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              Tambah Tugas
            </h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
            Pilih tingkat beban kognitifnya agar Sereva menempatkan urutan yang
            paling aman bagi energimu.
          </p>

          <form onSubmit={handleAddTask} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-title"
                className="text-xs font-semibold text-ink"
              >
                Judul tugas
              </label>
              <input
                id="task-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Susun kerangka slide presentasi"
                className="min-h-11 rounded-xl border border-linen-strong bg-canvas/55 px-3.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Beban Kognitif
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["LOW", "MEDIUM", "HIGH"] as const).map((load) => {
                  const active = cognitiveLoad === load;
                  return (
                    <button
                      key={load}
                      type="button"
                      onClick={() => setCognitiveLoad(load)}
                      className={`cursor-pointer rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all ${
                        active
                          ? LOAD_STYLES[load].activeClass
                          : "border-linen bg-canvas/75 text-ink-soft hover:bg-oat"
                      }`}
                    >
                      {LOAD_STYLES[load].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-minutes"
                className="flex items-center justify-between text-xs font-semibold text-ink"
              >
                <span>Perkiraan durasi</span>
                <span className="font-mono text-sage-deep">
                  {estimatedMinutes} mnt
                </span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[10, 15, 25, 35, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setEstimatedMinutes(mins)}
                    className={`cursor-pointer rounded-xl border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                      estimatedMinutes === mins
                        ? "border-sage/35 bg-sage-tint text-sage-deep"
                        : "border-linen bg-canvas/75 text-ink-soft hover:bg-oat"
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="task-due-date" className="text-xs font-semibold text-ink">
                Tanggal kalender <span className="font-normal text-ink-muted">(opsional)</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="min-h-11 rounded-xl border border-linen-strong bg-canvas/55 px-3.5 text-sm text-ink focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="task-notes"
                className="text-xs font-semibold text-ink"
              >
                Catatan{" "}
                <span className="font-normal text-ink-muted">(opsional)</span>
              </label>
              <textarea
                id="task-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Langkah kecil pertama atau konteks singkat…"
                className="rounded-xl border border-linen-strong bg-canvas/55 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={addingTask}
              className="mt-1 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-sage px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-6px_rgba(76,112,92,0.5)] transition-colors hover:bg-sage-deep disabled:opacity-60"
            >
              <Plus className="size-4" />
              <span>
                {addingTask ? "Menjadwalkan…" : "Tambahkan ke Antrean Adaptif"}
              </span>
            </button>
          </form>
        </section>

        {/* Kanan: Antrean Adaptif + Jeda + Pelindung Burnout */}
        <section className="flex flex-col gap-5 lg:col-span-8">
          <div className="calm-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-linen pb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Antrean Fokus Adaptif
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Disusun otomatis untuk Energi {plan.profile.level}/5 lengkap
                  dengan jeda pemulihan.
                </p>
              </div>
              <span className="rounded-full bg-sage-tint px-3.5 py-1 font-mono text-xs font-semibold text-sage-deep">
                {plan.blocks.filter((b) => b.kind === "TASK").length} tugas ·{" "}
                {plan.blocks.filter((b) => b.kind === "BREAK").length} jeda
              </span>
            </div>

            {plan.blocks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-sage-tint text-sage-deep">
                  <CheckCircle2 className="size-6" />
                </span>
                <div>
                  <p className="font-serif text-lg font-semibold text-ink">
                    Antrean aktifmu sudah bersih.
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-muted">
                    Tambahkan tugas di sebelah kiri, muat data sampel 7 hari,
                    atau gunakan Refleksi CBT untuk mengubah rasa cemas menjadi
                    satu langkah ringan.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 flex flex-col gap-3.5">
                {plan.blocks.map((block) => {
                  if (block.kind === "BREAK") {
                    const BreakIcon =
                      block.breakType === "eye_rest"
                        ? Eye
                        : block.breakType === "stretch"
                          ? Coffee
                          : Wind;
                    return (
                      <div
                        key={block.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-dashed border-sage/35 bg-sage-tint/45 px-5 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-sage-deep">
                            <BreakIcon className="size-4" />
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold tracking-wide text-sage-deep">
                                Jeda Pemulihan Wajib
                              </span>
                              <span className="font-mono text-xs font-semibold text-sage-deep">
                                · {block.durationMinutes} mnt
                              </span>
                            </div>
                            <p className="mt-0.5 text-sm font-semibold text-ink">
                              {block.title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                              {block.rationale}
                            </p>
                          </div>
                        </div>

                        <Link
                          href={`/workspace/focus?mode=break&minutes=${block.durationMinutes}`}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sage/25 bg-surface px-4 py-2 text-xs font-semibold text-sage-deep transition-colors hover:bg-sage hover:text-white"
                        >
                          <Wind className="size-3.5" />
                          <span>Mulai Jeda</span>
                        </Link>
                      </div>
                    );
                  }

                  const { task } = block;
                  const loadMeta = LOAD_STYLES[task.cognitiveLoad];

                  return (
                    <article
                      key={block.id}
                      className="calm-subcard flex flex-col justify-between gap-4 rounded-2xl p-4.5 transition-all hover:border-sage/30 hover:bg-surface sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleComplete(task)}
                          aria-label={`Tandai "${task.title}" selesai`}
                          className="mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-linen-strong bg-surface text-transparent transition-colors hover:border-sage hover:text-sage"
                        >
                          <Check className="size-3.5" />
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-ink-muted">
                              #{block.priorityRank}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${loadMeta.badgeClass}`}
                            >
                              {loadMeta.label}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                              <Clock className="size-3" />
                              {task.estimatedMinutes} mnt
                            </span>
                            {task.isMicroAction ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sage-tint px-2.5 py-0.5 text-[11px] font-semibold text-sage-deep">
                                <Sparkles className="size-3" />
                                Aksi Mikro CBT
                              </span>
                            ) : null}
                          </div>

                          <h3 className="mt-1.5 text-[15px] font-semibold text-ink">
                            {task.title}
                          </h3>
                          {task.notes ? (
                            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                              {task.notes}
                            </p>
                          ) : null}
                          <p className="mt-1.5 text-[11px] text-ink-muted">
                            {block.rationale}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        <Link
                          href={`/workspace/focus?taskId=${encodeURIComponent(task.id)}&minutes=${task.estimatedMinutes}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sage-deep"
                        >
                          <Play className="size-3.5" />
                          <span>Mulai Fokus</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label={`Hapus "${task.title}"`}
                          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-terracotta-tint hover:text-terracotta"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pelindung Burnout */}
          {plan.deferredHighLoad.length > 0 ? (
            <div className="rounded-3xl border border-terracotta/20 bg-terracotta-tint/55 p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-surface text-terracotta">
                  <ShieldAlert className="size-5" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    Pelindung Burnout — Tugas Berat Diparkir (
                    {plan.deferredHighLoad.length})
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    Karena energimu saat ini{" "}
                    <strong>{plan.profile.level}/5</strong>, Sereva menepi dulu
                    tugas beban berat ini agar pikiranmu tidak terbebani. Naikkan
                    skala energi ke 4–5/5 ketika sudah segar untuk memindahkannya
                    ke urutan teratas.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {plan.deferredHighLoad.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-2.5 rounded-2xl border border-terracotta/15 bg-surface/90 px-4 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="rounded-full bg-terracotta-tint px-2.5 py-0.5 text-[11px] font-semibold text-terracotta">
                        Beban Berat · {task.estimatedMinutes} mnt
                      </span>
                      <p className="mt-1.5 text-sm font-medium text-ink">
                        {task.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Link
                        href={`/workspace/focus?taskId=${encodeURIComponent(task.id)}&minutes=${task.estimatedMinutes}`}
                        className="rounded-xl border border-linen bg-canvas px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-oat hover:text-ink"
                      >
                        Tetap Kerjakan
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        aria-label={`Hapus "${task.title}"`}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl text-ink-muted hover:bg-terracotta-tint hover:text-terracotta"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Tugas Selesai */}
          {completedTasks.length > 0 ? (
            <div className="calm-card p-5">
              <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Pencapaian Selesai ({completedTasks.length})
              </h3>
              <ul className="mt-3.5 flex flex-col gap-2">
                {completedTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-canvas/75 px-4 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(task)}
                      className="flex cursor-pointer items-center gap-2.5 text-left"
                    >
                      <span className="inline-flex size-5 items-center justify-center rounded-md bg-sage text-white">
                        <Check className="size-3.5" />
                      </span>
                      <span className="text-sm text-ink-muted line-through">
                        {task.title}
                      </span>
                    </button>
                    <span className="font-mono text-xs text-ink-muted">
                      {task.estimatedMinutes} mnt
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
