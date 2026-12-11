"use client";

import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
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
    setMonth((current) =>
      new Date(current.getFullYear(), current.getMonth() + delta, 1),
    );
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah tugas.");
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? task : item)),
      );
    }
  }

  async function deleteTask(taskId: string) {
    setTasks((current) => current.filter((item) => item.id !== taskId));
    try {
      const response = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Gagal menghapus tugas.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus tugas.");
    }
  }

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(month);
  const selectedLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(fromDateKey(selectedDate));

  if (loading) {
    return (
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="calm-card h-130 animate-pulse lg:col-span-8" />
        <div className="calm-card h-130 animate-pulse lg:col-span-4" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            Jadwal harian
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            Kalender tugas
          </h1>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-2xl border border-terracotta/25 bg-terracotta-tint px-5 py-3.5 text-sm font-medium text-terracotta">
          {error}
        </div>
      ) : null}

      <div className="grid items-start gap-5 lg:grid-cols-12">
        <section className="calm-card p-3 sm:p-5 lg:col-span-8">
          <div className="flex items-center justify-between px-1 pb-4 sm:px-2">
            <h2 className="font-serif text-xl font-semibold capitalize text-ink">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setSelectedDate(todayKey);
                }}
                className="cursor-pointer rounded-xl border border-linen px-3 py-2 text-xs font-semibold text-ink-soft hover:bg-oat"
              >
                Hari ini
              </button>
              <button type="button" onClick={() => moveMonth(-1)} aria-label="Bulan sebelumnya" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-linen text-ink-soft hover:bg-oat">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" onClick={() => moveMonth(1)} aria-label="Bulan berikutnya" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-linen text-ink-soft hover:bg-oat">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7">
            {DAY_NAMES.map((day) => (
              <div key={day} className="pb-2 text-center text-[10px] font-semibold tracking-wide text-ink-muted uppercase sm:text-xs">
                {day}
              </div>
            ))}
            {calendarDays.map((date) => {
              const key = toDateKey(date);
              const inMonth = date.getMonth() === month.getMonth();
              const dayTasks = tasks.filter((task) => taskDateKey(task) === key);
              const openCount = dayTasks.filter((task) => task.status !== "COMPLETED").length;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDate(key)}
                  className={`relative min-h-19 border-t border-linen px-1 py-2 text-left transition-colors sm:min-h-24 sm:px-2 ${
                    selectedDate === key ? "bg-sage-tint/75" : "hover:bg-canvas/75"
                  } ${inMonth ? "text-ink" : "text-ink-muted/55"}`}
                >
                  <span className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold sm:size-7 ${
                    key === todayKey ? "bg-sage text-white" : ""
                  }`}>
                    {date.getDate()}
                  </span>
                  {openCount > 0 ? (
                    <span className="mt-1 block truncate text-[9px] font-medium text-sage-deep sm:text-[11px]">
                      {openCount} tugas
                    </span>
                  ) : null}
                  <span className="mt-1 hidden flex-col gap-1 sm:flex">
                    {dayTasks.slice(0, 2).map((task) => (
                      <span key={task.id} className={`truncate rounded-md px-1.5 py-0.5 text-[10px] ${
                        task.status === "COMPLETED" ? "bg-oat text-ink-muted line-through" : "bg-sage-tint text-sage-deep"
                      }`}>
                        {task.title}
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="calm-card p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-sage" />
            <h2 className="font-serif text-xl font-semibold capitalize text-ink">
              {selectedLabel}
            </h2>
          </div>

          <form onSubmit={handleAdd} className="mt-5 flex gap-2">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Tambah tugas tanggal ini"
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-linen-strong bg-canvas/55 px-3.5 text-sm text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
            />
            <button type="submit" disabled={saving} aria-label="Tambah tugas" className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-sage text-white hover:bg-sage-deep disabled:opacity-60">
              <Plus className="size-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-col gap-2">
            {selectedTasks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-linen px-4 py-6 text-center text-xs leading-relaxed text-ink-muted">
                Belum ada tugas untuk tanggal ini.
              </p>
            ) : (
              selectedTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-2 rounded-xl border border-linen bg-canvas/55 p-3">
                  <button type="button" onClick={() => void toggleTask(task)} aria-label={task.status === "COMPLETED" ? "Tandai belum selesai" : "Tandai selesai"} className={`mt-0.5 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border ${task.status === "COMPLETED" ? "border-sage bg-sage text-white" : "border-linen-strong bg-surface text-transparent"}`}>
                    <Check className="size-3" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${task.status === "COMPLETED" ? "text-ink-muted line-through" : "text-ink"}`}>
                      {task.title}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-muted">{task.estimatedMinutes} menit</p>
                  </div>
                  <button type="button" onClick={() => void updateTask(task, null)} title="Hapus dari kalender" className="cursor-pointer rounded-md p-1 text-ink-muted hover:bg-oat hover:text-terracotta">
                    <CalendarDays className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => void deleteTask(task.id)} aria-label="Hapus tugas" className="cursor-pointer rounded-md p-1 text-ink-muted hover:bg-oat hover:text-terracotta">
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
                  <button key={task.id} type="button" onClick={() => void updateTask(task, selectedDate)} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-linen bg-canvas/55 px-3 py-2 text-left text-xs text-ink-soft hover:bg-sage-tint/60">
                    <span className="truncate">{task.title}</span>
                    <Plus className="size-3.5 shrink-0 text-sage" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
