"use client";

import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { PlannerTaskItem } from "@/lib/planner-engine";

const DAY_NAMES = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fromDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function taskDateKey(task: PlannerTaskItem) {
  if (!task.dueDate) return null;
  return task.dueDate.slice(0, 10);
}

export function CalendarWorkspace() {
  const today = new Date();
  const todayKey = toDateKey(today);
  const [month, setMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [tasks, setTasks] = useState<PlannerTaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deletedTask, setDeletedTask] = useState<PlannerTaskItem | null>(null);

  useEffect(() => {
    async function loadTasks() {
      try {
        const response = await fetch("/api/tasks", { cache: "no-store" });
        if (!response.ok) throw new Error("Gagal memuat kalender.");
        const data = (await response.json()) as { tasks: PlannerTaskItem[] };
        setTasks(data.tasks);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat kalender.");
      } finally {
        setLoading(false);
      }
    }
    void loadTasks();
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!deletedTask) return;
    const timeout = window.setTimeout(() => setDeletedTask(null), 6000);
    return () => window.clearTimeout(timeout);
  }, [deletedTask]);

  useEffect(() => {
    function handleCalendarShortcut(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setMonth((current) => {
          const next = new Date(
            current.getFullYear(),
            current.getMonth() - 1,
            1,
          );
          setSelectedDate(toDateKey(next));
          return next;
        });
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setMonth((current) => {
          const next = new Date(
            current.getFullYear(),
            current.getMonth() + 1,
            1,
          );
          setSelectedDate(toDateKey(next));
          return next;
        });
      }
    }

    window.addEventListener("keydown", handleCalendarShortcut);
    return () => window.removeEventListener("keydown", handleCalendarShortcut);
  }, []);

  const calendarDays = useMemo(() => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const first = new Date(year, monthIndex, 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const gridStart = new Date(year, monthIndex, 1 - mondayOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      return date;
    });
  }, [month]);

  const selectedTasks = tasks.filter(
    (task) => taskDateKey(task) === selectedDate,
  );
  const unscheduledTasks = tasks.filter(
    (task) => !task.dueDate && task.status !== "COMPLETED",
  );

  function moveMonth(delta: number) {
    setMonth((current) => {
      const next = new Date(
        current.getFullYear(),
        current.getMonth() + delta,
        1,
      );
      setSelectedDate(toDateKey(next));
      return next;
    });
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2) {
      setError("Masukkan judul tugas minimal 2 karakter.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          dueDate: selectedDate,
          cognitiveLoad: "MEDIUM",
          estimatedMinutes: 25,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        task?: PlannerTaskItem;
        error?: string;
      } | null;
      if (!response.ok || !data?.task) {
        throw new Error(data?.error || "Gagal menjadwalkan tugas.");
      }
      setTasks((current) => [data.task!, ...current]);
      setTitle("");
      setNotice("Tugas berhasil dijadwalkan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menjadwalkan tugas.");
    } finally {
      setSaving(false);
    }
  }

  async function updateTask(task: PlannerTaskItem, dueDate: string | null) {
    setSaving(true);
    setError(null);
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id
          ? {
              ...item,
              dueDate: dueDate ? `${dueDate}T00:00:00.000Z` : null,
            }
          : item,
      ),
    );
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dueDate }),
      });
      if (!response.ok) throw new Error("Gagal mengubah jadwal tugas.");
      setNotice(
        dueDate ? "Tugas dipindahkan ke tanggal dipilih." : "Tugas dikembalikan ke tanpa tanggal.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah jadwal.");
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? task : item)),
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task: PlannerTaskItem) {
    const nextStatus = task.status === "COMPLETED" ? "TODO" : "COMPLETED";
    setTasks((current) =>
      current.map((item) =>
        item.id === task.id ? { ...item, status: nextStatus } : item,
      ),
    );
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) throw new Error("Gagal mengubah status tugas.");
      setNotice(
        nextStatus === "COMPLETED"
          ? "Tugas ditandai selesai."
          : "Tugas ditandai belum selesai.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah tugas.");
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? task : item)),
      );
    }
  }

  async function deleteTask(taskId: string) {
    const removedTask = tasks.find((item) => item.id === taskId);
    if (removedTask) setDeletedTask(removedTask);
    setTasks((current) => current.filter((item) => item.id !== taskId));
    try {
      const response = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Gagal menghapus tugas.");
      setNotice("Tugas dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus tugas.");
      if (removedTask) {
        setTasks((current) => [removedTask, ...current]);
      }
      setDeletedTask(null);
    }
  }

  async function undoDelete() {
    if (!deletedTask) return;
    const taskToRestore = deletedTask;
    setDeletedTask(null);
    setSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: taskToRestore.title,
          notes: taskToRestore.notes,
          dueDate: taskToRestore.dueDate
            ? taskToRestore.dueDate.slice(0, 10)
            : null,
          cognitiveLoad: taskToRestore.cognitiveLoad,
          estimatedMinutes: taskToRestore.estimatedMinutes,
          isMicroAction: taskToRestore.isMicroAction,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        task?: PlannerTaskItem;
        error?: string;
      } | null;
      if (!response.ok || !data?.task) {
        throw new Error(data?.error || "Gagal mengembalikan tugas.");
      }
      if (taskToRestore.status === "COMPLETED") {
        await fetch(`/api/tasks/${data.task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "COMPLETED" }),
        });
      }
      setTasks((current) => [
        {
          ...data.task!,
          status: taskToRestore.status,
        },
        ...current,
      ]);
      setNotice("Penghapusan dibatalkan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengembalikan tugas.");
    } finally {
      setSaving(false);
    }
  }

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(month);
  const dateLabelFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [],
  );
  const selectedLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(fromDateKey(selectedDate));
  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(today);

  if (loading) {
    return (
      <div className="grid min-w-0 min-h-[calc(100dvh-4rem)] lg:h-dvh lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
        <div className="animate-pulse border-r border-linen bg-surface" />
        <div className="animate-pulse bg-surface" />
      </div>
    );
  }

  return (
    <div className="flex min-w-0 min-h-[calc(100dvh-4rem)] flex-col bg-surface lg:h-dvh lg:min-h-0 lg:overflow-hidden">
      <header className="flex shrink-0 items-center px-4 py-3 sm:px-6 lg:h-[88px] lg:px-7 lg:py-0">
        <div>
          <h1 className="text-xl leading-[1.15] font-medium tracking-[-0.02em] text-ink capitalize sm:text-[26px]">
            {todayLabel}
          </h1>
          <p className="mt-1 max-w-[32rem] text-xs leading-relaxed text-ink-soft sm:text-sm">
            Jadwalkan tugas per tanggal atau tarik dari antrean tanpa tanggal
          </p>
        </div>
      </header>

      {error ? (
        <div role="alert" className="mx-5 mb-3 rounded-xl border border-terracotta/25 bg-terracotta-tint px-4 py-3 text-sm font-medium text-terracotta lg:mx-7">
          {error}
        </div>
      ) : null}

      <div className="grid min-w-0 min-h-0 flex-1 items-stretch border-t border-linen lg:grid-cols-[minmax(0,1fr)_21.25rem]">
        <section className="flex min-w-0 flex-col bg-surface px-3 py-3 sm:px-5 sm:py-5 lg:min-h-0 lg:p-6 lg:pr-7">
          <div className="flex shrink-0 items-center justify-between gap-2 pb-3">
            <h2 className="min-w-0 text-lg font-medium capitalize text-ink sm:text-xl">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setSelectedDate(todayKey);
                }}
                className="h-8 cursor-pointer rounded-lg border border-linen bg-canvas px-2.5 text-[11px] font-medium text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:h-9 sm:px-3 sm:text-xs"
              >
                Hari ini
              </button>
              <button type="button" onClick={() => moveMonth(-1)} aria-label="Bulan sebelumnya" title="Bulan sebelumnya (panah kiri)" className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-linen bg-surface text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:size-9">
                <ChevronLeft className="size-4" strokeWidth={1.5} />
              </button>
              <button type="button" onClick={() => moveMonth(1)} aria-label="Bulan berikutnya" title="Bulan berikutnya (panah kanan)" className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-linen bg-surface text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:size-9">
                <ChevronRight className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="grid min-w-0 overflow-hidden rounded-xl border border-linen grid-cols-7 grid-rows-[auto_repeat(6,minmax(3.25rem,1fr))] lg:min-h-0 lg:flex-1 lg:grid-rows-[auto_repeat(6,minmax(0,1fr))]">
            {DAY_NAMES.map((day) => (
              <div key={day} className="flex h-9 items-center justify-center border-b border-linen bg-canvas/45 text-xs font-medium text-ink-muted">
                {day}
              </div>
            ))}
            {calendarDays.map((date) => {
              const key = toDateKey(date);
              const inMonth = date.getMonth() === month.getMonth();
              const dayTasks = tasks.filter((task) => taskDateKey(task) === key);
              const openCount = dayTasks.filter(
                (task) => task.status !== "COMPLETED",
              ).length;
              const completedCount = dayTasks.length - openCount;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  aria-label={`${dateLabelFormatter.format(date)}${dayTasks.length ? `, ${dayTasks.length} tugas` : ""}`}
                  aria-current={key === todayKey ? "date" : undefined}
                  aria-pressed={selectedDate === key}
                  className={`relative min-w-0 min-h-0 overflow-hidden border-b border-r border-linen px-1 py-1.5 text-left transition-all hover:z-10 hover:shadow-[inset_0_0_0_1px_rgba(76,112,92,0.12)] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sage sm:px-2 sm:py-2 ${
                    selectedDate === key
                      ? "z-[1] bg-sage-tint/90 shadow-[inset_0_0_0_2px_rgba(76,112,92,0.22)]"
                      : "hover:bg-canvas/75"
                  } ${inMonth ? "text-ink" : "text-ink-muted/70"}`}
                >
                  <span className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold ring-offset-surface sm:size-7 ${
                    key === todayKey
                      ? "bg-sage text-white ring-2 ring-sage/20"
                      : selectedDate === key
                        ? "bg-surface text-sage-deep ring-1 ring-sage/25"
                        : ""
                  }`}>
                    {date.getDate()}
                  </span>
                  {dayTasks.length > 0 ? (
                    <span className="absolute right-1 top-2 flex items-center gap-0.5 sm:right-2" aria-hidden="true">
                      {openCount > 0 ? (
                        <span className="size-1.5 rounded-full bg-sage" />
                      ) : null}
                      {completedCount > 0 ? (
                        <span className="size-1.5 rounded-full bg-ink-muted/60" />
                      ) : null}
                    </span>
                  ) : null}
                  {openCount > 0 ? (
                    <span className="mt-1 block truncate text-[9px] font-medium text-sage-deep sm:hidden">
                      {openCount} tugas
                    </span>
                  ) : null}
                  <span className="mt-1 hidden flex-col gap-1 sm:flex">
                    {dayTasks.slice(0, 1).map((task) => (
                      <span key={task.id} className={`truncate rounded-md px-1.5 py-0.5 text-[10px] ${
                        task.status === "COMPLETED" ? "bg-oat text-ink-muted line-through" : "bg-sage-tint text-sage-deep"
                      }`}>
                        {task.title}
                      </span>
                    ))}
                    {dayTasks.length > 1 ? (
                      <span className="truncate text-[10px] text-ink-muted">
                        +{dayTasks.length - 1} lagi
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="serene-scroll min-w-0 border-t border-linen bg-surface p-5 sm:p-6 lg:min-h-0 lg:border-t-0 lg:border-l lg:overflow-y-auto">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="size-4 text-sage" strokeWidth={1.5} />
            <div>
              <p className="text-xs text-ink-muted">Agenda</p>
              <h2 className="text-base font-medium capitalize text-ink">
                {selectedLabel}
              </h2>
            </div>
          </div>

          <form onSubmit={handleAdd} className="mt-5 flex gap-2">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              aria-label="Judul tugas baru"
              aria-invalid={title.length > 0 && title.trim().length < 2}
              placeholder="Tambah tugas"
              maxLength={160}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-linen-strong bg-canvas/55 px-3.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
            />
            <button type="submit" disabled={saving || title.trim().length < 2} aria-label="Tambah tugas" className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-sage text-white hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-50">
              <Plus className="size-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-col gap-2">
            {selectedTasks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-linen px-4 py-6 text-center text-xs leading-relaxed text-ink-muted">
                Tidak ada tugas terjadwal.
              </p>
            ) : (
              selectedTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-2 rounded-xl border border-linen bg-canvas/55 p-3">
                  <button type="button" onClick={() => void toggleTask(task)} disabled={saving} aria-label={task.status === "COMPLETED" ? "Tandai belum selesai" : "Tandai selesai"} className={`mt-0.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-50 ${task.status === "COMPLETED" ? "border-sage bg-sage text-white" : "border-linen-strong bg-surface text-transparent"}`}>
                    <Check className="size-3" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${task.status === "COMPLETED" ? "text-ink-muted line-through" : "text-ink"}`}>
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="size-3" />
                        {task.estimatedMinutes} menit
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Beban {task.cognitiveLoad === "LOW" ? "ringan" : task.cognitiveLoad === "HIGH" ? "tinggi" : "sedang"}
                      </span>
                    </div>
                  </div>
                  <button type="button" onClick={() => void updateTask(task, null)} disabled={saving} aria-label="Kembalikan tugas ke tanpa tanggal" title="Kembalikan ke tanpa tanggal" className="cursor-pointer rounded-md p-1.5 text-ink-muted hover:bg-oat hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-50">
                    <CalendarDays className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => void deleteTask(task.id)} disabled={saving} aria-label="Hapus tugas" title="Hapus tugas" className="cursor-pointer rounded-md p-1.5 text-ink-muted hover:bg-oat hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:cursor-not-allowed disabled:opacity-50">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {unscheduledTasks.length > 0 ? (
            <div className="mt-6 border-t border-linen pt-5">
              <p className="text-xs font-semibold text-ink-soft">Tugas tanpa tanggal</p>
              <div className="mt-2 flex flex-col gap-2">
                {unscheduledTasks.slice(0, 6).map((task) => (
                  <button key={task.id} type="button" onClick={() => void updateTask(task, selectedDate)} disabled={saving} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-linen bg-canvas/55 px-3 py-2 text-left text-xs text-ink-soft hover:bg-sage-tint/60 disabled:cursor-not-allowed disabled:opacity-50">
                    <span className="truncate">{task.title}</span>
                    <Plus className="size-3.5 shrink-0 text-sage" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {(notice || deletedTask) ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex min-w-[16rem] -translate-x-1/2 items-center justify-between gap-4 rounded-xl border border-linen bg-surface px-4 py-3 text-sm font-medium text-ink shadow-lg md:bottom-5"
        >
          <span>{deletedTask ? "Tugas dihapus." : notice}</span>
          {deletedTask ? (
            <button
              type="button"
              onClick={() => void undoDelete()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-sage-deep hover:bg-sage-tint disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Undo2 className="size-3.5" />
              Urungkan
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
