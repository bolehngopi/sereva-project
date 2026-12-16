"use client";

import {
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  PlusCircle,
  Wind,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { APPLE_EASE } from "@/components/motion/motion-config";
import {
  STRESS_CATEGORIES,
  type StressCategoryValue,
} from "@/lib/cbt-engine";

interface CbtReflectionRecord {
  id: string;
  triggerCategory: StressCategoryValue;
  complaint: string;
  thoughtPattern: string;
  reframing: string;
  microActionTitle: string;
  source: string;
  addedToPlanner: boolean;
  createdAt: string;
}

const SAMPLE_PROMPTS: Array<{
  category: StressCategoryValue;
  text: string;
}> = [
  {
    category: "DEADLINE_PRESSURE",
    text: "Ada tiga tugas besar yang tenggatnya sebelum Jumat dan aku jadi terpaku karena takut semuanya gagal tepat waktu.",
  },
  {
    category: "PERFECTIONISM",
    text: "Aku terus mengulang membuat halaman pembuka presentasi karena rasanya belum cukup rapi untuk dilihat orang lain.",
  },
  {
    category: "INFORMATION_OVERLOAD",
    text: "Ada 20 tab terbuka di browser dan kepalaku rasanya berkabut sampai lupa hal mana yang mau dikerjakan duluan.",
  },
];

export function CbtReframeWorkspace() {
  const [triggerCategory, setTriggerCategory] =
    useState<StressCategoryValue>("DEADLINE_PRESSURE");
  const [complaint, setComplaint] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{
    reflection: CbtReflectionRecord;
    compassionateNote?: string;
  } | null>(null);
  const [history, setHistory] = useState<CbtReflectionRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadReflections() {
      try {
        const res = await fetch("/api/cbt", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { reflections: CbtReflectionRecord[] };
        if (active) {
          setHistory(data.reflections);
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    void loadReflections();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (complaint.trim().length < 6) {
      setError(
        "Tuliskan minimal satu kalimat singkat tentang apa yang terasa berat",
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/cbt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          triggerCategory,
          complaint: complaint.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        reflection?: CbtReflectionRecord;
        compassionateNote?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.reflection) {
        throw new Error(
          data?.error || "Belum bisa memproses refleksi saat ini",
        );
      }

      setLatestResult({
        reflection: data.reflection,
        compassionateNote: data.compassionateNote,
      });
      setHistory((prev) => [data.reflection!, ...prev]);
      setComplaint("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kendala singkat");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePromoteToPlanner(reflectionId: string) {
    setPromotingId(reflectionId);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(`/api/cbt/${reflectionId}/promote`, {
        method: "POST",
      });
      if (!res.ok)
        throw new Error("Belum bisa menambahkan aksi mikro ke Perencana");

      setHistory((prev) =>
        prev.map((item) =>
          item.id === reflectionId ? { ...item, addedToPlanner: true } : item,
        ),
      );
      setLatestResult((prev) =>
        prev && prev.reflection.id === reflectionId
          ? {
              ...prev,
              reflection: { ...prev.reflection, addedToPlanner: true },
            }
          : prev,
      );
      setNotice("Aksi mikro ditambahkan sebagai tugas beban ringan di Perencana");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambahkan tugas");
    } finally {
      setPromotingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen pb-5">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
            Refleksi kognitif (CBT)
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Urai pikiran berat menjadi sudut pandang seimbang dan satu langkah 10 menit
          </p>
        </div>

        <Link
          href="/workspace/focus?mode=overwhelmed"
          className="inline-flex h-10 items-center gap-2 rounded-[10px] border border-linen-strong bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle"
        >
          <Wind aria-hidden="true" className="size-4 text-sage" strokeWidth={1.5} />
          <span>Tarik napas 60d dulu</span>
        </Link>
      </div>

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage/20 bg-sage-tint px-4 py-3 text-sm text-sage-deep"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
            {notice}
          </span>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1 text-xs font-medium underline underline-offset-4"
          >
            <span>Buka perencana</span>
            <ArrowRight aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
          </Link>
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

      {/* Balanced 2-Column Workspace — Right History Scrolls Internally, Never Stretching the Page */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left: CBT Composer */}
        <section className="calm-card rounded-2xl p-6 lg:col-span-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <span className="text-sm font-medium text-ink">
                1. Pilih pemicu yang paling terasa
              </span>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {STRESS_CATEGORIES.map((item) => {
                  const selected = triggerCategory === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTriggerCategory(item.value)}
                      className={`flex cursor-pointer flex-col items-start rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                        selected
                          ? "border-sage bg-sage-tint/80"
                          : "border-linen bg-canvas hover:border-linen-strong hover:bg-subtle/70"
                      }`}
                    >
                      <span
                        className={`text-sm font-medium ${
                          selected ? "text-sage-deep" : "text-ink"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="cbt-complaint"
                className="text-sm font-medium text-ink"
              >
                2. Tuliskan 1–2 kalimat jujur
              </label>
              <textarea
                id="cbt-complaint"
                rows={4}
                required
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Aku merasa kewalahan melihat sisa pekerjaan yang menumpuk"
                className="mt-3 w-full rounded-xl border border-linen-strong bg-canvas p-4 text-sm leading-relaxed text-ink placeholder:text-xs placeholder:text-ink-muted/70 focus:border-sage focus:bg-surface focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-muted">Contoh cepat</span>
                {SAMPLE_PROMPTS.map((sample, idx) => (
                  <button
                    key={sample.category}
                    type="button"
                    onClick={() => {
                      setTriggerCategory(sample.category);
                      setComplaint(sample.text);
                    }}
                    className="h-8 cursor-pointer rounded-lg border border-linen bg-canvas px-3 text-xs font-medium text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink"
                  >
                    Kasus #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-sage px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-65"
            >
              <span>
                {submitting
                  ? "Menyusun sudut pandang baru…"
                  : "Urai pikiran & sarankan aksi mikro"}
              </span>
              <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </button>
          </form>
        </section>

        {/* Right: Animated Output Card + Internally Scrollable History Panel */}
        <section className="flex flex-col gap-5 lg:col-span-6">
          <AnimatePresence mode="wait">
            {latestResult ? (
              <motion.div
                key={latestResult.reflection.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: APPLE_EASE }}
                className="calm-card overflow-hidden rounded-2xl border-sage/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-linen bg-canvas px-6 py-3.5">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-warm">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-amber-warm"
                    />
                    Pola pikir: {latestResult.reflection.thoughtPattern}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    {latestResult.reflection.source === "ai"
                      ? "CBT AI"
                      : "CBT bawaan"}
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-xs text-ink-muted">
                    Sudut pandang lebih seimbang
                  </p>
                  <blockquote className="mt-2 border-l-2 border-sage pl-4 text-base leading-relaxed font-medium text-ink">
                    &ldquo;{latestResult.reflection.reframing}&rdquo;
                  </blockquote>
                  {latestResult.compassionateNote ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                      {latestResult.compassionateNote}
                    </p>
                  ) : null}

                  <div className="mt-4 rounded-xl border border-sage/20 bg-sage-tint/65 p-4">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-sage-deep">
                        Rekomendasi aksi mikro
                      </span>
                      <span className="font-mono text-sage tabular-nums">
                        10 mnt · Ringan
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-ink">
                      {latestResult.reflection.microActionTitle}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {latestResult.reflection.addedToPlanner ? (
                        <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-sage px-3.5 text-xs font-medium text-white">
                          <Check aria-hidden="true" className="size-4" strokeWidth={1.5} />
                          <span>Sudah di perencana</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={promotingId === latestResult.reflection.id}
                          onClick={() =>
                            handlePromoteToPlanner(latestResult.reflection.id)
                          }
                          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-sage px-4 text-xs font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep disabled:opacity-60"
                        >
                          <PlusCircle aria-hidden="true" className="size-4" strokeWidth={1.5} />
                          <span>
                            {promotingId === latestResult.reflection.id
                              ? "Menambahkan…"
                              : "Tambah ke perencana"}
                          </span>
                        </button>
                      )}

                      <Link
                        href="/workspace"
                        className="inline-flex h-9 items-center rounded-lg border border-linen-strong bg-surface px-3.5 text-xs font-medium text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink"
                      >
                        Buka perencana
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty-result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="calm-card rounded-2xl p-6 text-center"
              >
                <Brain
                  aria-hidden="true"
                  className="mx-auto size-6 text-sage"
                  strokeWidth={1.5}
                />
                <h2 className="mt-2.5 text-base font-medium text-ink">
                  Hasil refleksi tampil di sini
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-ink-muted">
                  Pilih pemicu dan tuliskan keluhan singkat untuk menerima sudut
                  pandang CBT dan satu aksi mikro 10 menit.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Internally Bounded Scrollable History Card — fixes infinite page stretch! */}
          <div className="calm-card flex flex-col overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-linen bg-surface px-5 py-3.5">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-medium text-ink">
                  Riwayat refleksi ({history.length})
                </h2>
                {history.length > 2 ? (
                  <span className="text-xs text-ink-muted">
                    · Gulir di dalam
                  </span>
                ) : null}
              </div>
              <Link
                href="/workspace/analytics"
                className="text-xs font-medium text-sage hover:underline"
              >
                Lihat tren pemicu
              </Link>
            </div>

            {loadingHistory ? (
              <div className="p-5">
                <div className="h-24 rounded-xl bg-subtle" />
              </div>
            ) : history.length === 0 ? (
              <p className="px-5 py-8 text-sm text-ink-muted">
                Belum ada catatan refleksi tersimpan
              </p>
            ) : (
              <div
                tabIndex={0}
                aria-label="Daftar riwayat refleksi CBT"
                className="serene-scroll max-h-[380px] divide-y divide-linen overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sage"
              >
                {history.map((item) => {
                  const categoryLabel =
                    STRESS_CATEGORIES.find(
                      (c) => c.value === item.triggerCategory,
                    )?.label ?? item.triggerCategory;
                  return (
                    <article
                      key={item.id}
                      className="px-5 py-4 transition-colors duration-150 hover:bg-canvas/55"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-ink-soft">
                          {categoryLabel}
                        </span>
                        <span className="text-amber-warm">
                          {item.thoughtPattern}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        &ldquo;{item.complaint}&rdquo;
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink">
                        {item.reframing}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-sage">
                          Aksi mikro: {item.microActionTitle}
                        </span>
                        {item.addedToPlanner ? (
                          <span className="inline-flex items-center gap-1 text-xs text-sage">
                            <Check aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                            Di perencana
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={promotingId === item.id}
                            onClick={() => handlePromoteToPlanner(item.id)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-linen-strong bg-surface px-3 text-xs font-medium text-ink-soft transition-colors duration-150 hover:bg-subtle hover:text-ink"
                          >
                            <PlusCircle aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                            <span>Tambah</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
