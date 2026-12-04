"use client";

import {
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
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
        "Tuliskan minimal satu kalimat singkat tentang apa yang sedang terasa berat saat ini.",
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
          data?.error || "Belum bisa memproses refleksi saat ini.",
        );
      }

      setLatestResult({
        reflection: data.reflection,
        compassionateNote: data.compassionateNote,
      });
      setHistory((prev) => [data.reflection!, ...prev]);
      setComplaint("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kendala singkat.");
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
        throw new Error("Belum bisa menambahkan aksi mikro ke Perencana.");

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
      setNotice(
        "Aksi mikro berhasil ditambahkan sebagai tugas Beban Ringan di Perencana Energimu!",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambahkan tugas.");
    } finally {
      setPromotingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
            Refleksi Kognitif Cerdas · CBT Mikro
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink">
            Urai beban pikiran menjadi satu langkah tenang.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Berbasis Cognitive Behavioral Therapy (CBT). Pilih pemicu stres yang
            paling terasa, tulis 1–2 kalimat jujur, dan terima sudut pandang
            lebih seimbang beserta satu aksi mikro untuk daftar tugasmu.
          </p>
        </div>

        <Link
          href="/workspace/focus?mode=overwhelmed"
          className="inline-flex items-center gap-2 rounded-xl border border-sage/25 bg-sage-tint px-4 py-2.5 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df]"
        >
          <Wind className="size-4" />
          <span>Tarik Napas 60 Detik Dulu</span>
        </Link>
      </div>

      {notice ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage/25 bg-sage-tint px-5 py-3.5 text-sm font-medium text-sage-deep"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            {notice}
          </span>
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
          >
            <span>Buka Perencana</span>
            <ArrowRight className="size-3.5" />
          </Link>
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

      <div className="grid items-start gap-7 lg:grid-cols-12">
        {/* Kiri: Jurnal Refleksi CBT */}
        <section className="calm-card rounded-[28px] p-6 sm:p-7 lg:col-span-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <span className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                Langkah 1 · Apa yang paling terasa berat sekarang?
              </span>
              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {STRESS_CATEGORIES.map((item) => {
                  const selected = triggerCategory === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTriggerCategory(item.value)}
                      className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                        selected
                          ? "border-sage/45 bg-sage-tint/90 shadow-2xs"
                          : "border-linen bg-canvas/65 hover:border-sage/30 hover:bg-oat/65"
                      }`}
                    >
                      <span
                        className={`text-sm font-semibold ${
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
                className="text-xs font-semibold tracking-wider text-ink-muted uppercase"
              >
                Langkah 2 · Ceritakan dalam 1–2 kalimat jujur
              </label>
              <textarea
                id="cbt-complaint"
                rows={4}
                required
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                placeholder="Contoh: Aku merasa kewalahan melihat sisa pekerjaan yang menumpuk dan malah bengong menatap layar..."
                className="mt-3 w-full rounded-2xl border border-linen-strong bg-canvas/55 p-4 text-sm leading-relaxed text-ink placeholder:text-ink-muted/75 focus:border-sage focus:bg-surface focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  Coba cepat:
                </span>
                {SAMPLE_PROMPTS.map((sample, idx) => (
                  <button
                    key={sample.category}
                    type="button"
                    onClick={() => {
                      setTriggerCategory(sample.category);
                      setComplaint(sample.text);
                    }}
                    className="cursor-pointer rounded-xl border border-linen bg-canvas px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-sage/35 hover:bg-oat hover:text-ink"
                  >
                    Contoh #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-sage px-5 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(76,112,92,0.5)] transition-colors hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-65"
            >
              <Sparkles className="size-4" />
              <span>
                {submitting
                  ? "Menyusun sudut pandang baru yang tenang…"
                  : "Urai Pikiran & Sarankan Aksi Mikro"}
              </span>
            </button>
          </form>
        </section>

        {/* Kanan: Hasil Reframing + Riwayat */}
        <section className="flex flex-col gap-6 lg:col-span-6">
          {latestResult ? (
            <div className="calm-card rounded-[28px] border-sage/25 p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-tint px-3.5 py-1 text-xs font-semibold text-amber-warm">
                  <Brain className="size-3.5" />
                  Pola Pikir: {latestResult.reflection.thoughtPattern}
                </span>
                <span className="rounded-full bg-oat/80 px-3 py-1 font-mono text-[11px] font-medium text-ink-muted">
                  {latestResult.reflection.source === "ai"
                    ? "CBT AI Terstruktur"
                    : "Mesin CBT Bawaan"}
                </span>
              </div>

              <div className="mt-5">
                <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                  Sudut Pandang Lebih Seimbang
                </p>
                <p className="mt-2 font-serif text-lg leading-relaxed text-ink">
                  &ldquo;{latestResult.reflection.reframing}&rdquo;
                </p>
                {latestResult.compassionateNote ? (
                  <p className="mt-2.5 text-xs leading-relaxed italic text-ink-soft">
                    {latestResult.compassionateNote}
                  </p>
                ) : null}
              </div>

              <div className="mt-6 rounded-2xl border border-sage/20 bg-sage-tint/70 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-wider text-sage-deep uppercase">
                    Rekomendasi Aksi Mikro 10 Menit
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-sage-deep">
                    Beban Ringan
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">
                  {latestResult.reflection.microActionTitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {latestResult.reflection.addedToPlanner ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-white">
                      <Check className="size-4" />
                      <span>Sudah Masuk Perencana</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={promotingId === latestResult.reflection.id}
                      onClick={() =>
                        handlePromoteToPlanner(latestResult.reflection.id)
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sage px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-deep disabled:opacity-60"
                    >
                      <PlusCircle className="size-4" />
                      <span>
                        {promotingId === latestResult.reflection.id
                          ? "Menambahkan…"
                          : "1-Klik Tambah ke Perencana"}
                      </span>
                    </button>
                  )}

                  <Link
                    href="/workspace"
                    className="inline-flex items-center gap-1 rounded-xl border border-sage/25 bg-surface px-4 py-2.5 text-xs font-semibold text-sage-deep transition-colors hover:bg-canvas"
                  >
                    <span>Lihat di Perencana</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="calm-card rounded-[28px] border-dashed p-7 text-center">
              <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-sage-tint text-sage-deep">
                <Brain className="size-6" />
              </span>
              <h2 className="mt-4 font-serif text-xl font-semibold text-ink">
                Hasil refleksi CBT akan muncul di sini
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-ink-soft">
                Sereva mengidentifikasi pola pikir negatif yang memicu stres,
                memberikan sudut pandang baru yang lebih rasional, dan merangkum
                satu aksi mikro ringan yang langsung siap masuk ke daftar
                tugasmu.
              </p>
            </div>
          )}

          {/* Riwayat Refleksi */}
          <div className="calm-card rounded-[28px] p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-linen pb-4">
              <h2 className="font-serif text-lg font-semibold text-ink">
                Catatan Refleksi Terbaru ({history.length})
              </h2>
              <Link
                href="/workspace/analytics"
                className="text-xs font-semibold text-sage-deep hover:underline"
              >
                Lihat Tren Pemicu →
              </Link>
            </div>

            {loadingHistory ? (
              <div className="mt-4 h-28 animate-pulse rounded-2xl bg-oat" />
            ) : history.length === 0 ? (
              <p className="mt-4 text-xs text-ink-muted">
                Belum ada refleksi CBT tersimpan. Mulai catatan pertamamu di
                sebelah kiri.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-3.5">
                {history.slice(0, 6).map((item) => {
                  const categoryLabel =
                    STRESS_CATEGORIES.find(
                      (c) => c.value === item.triggerCategory,
                    )?.label ?? item.triggerCategory;
                  return (
                    <article
                      key={item.id}
                      className="calm-subcard rounded-2xl p-4.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-oat px-3 py-0.5 text-[11px] font-semibold text-ink-soft">
                          {categoryLabel}
                        </span>
                        <span className="text-[11px] font-semibold text-amber-warm">
                          {item.thoughtPattern}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed italic text-ink-muted">
                        &ldquo;{item.complaint}&rdquo;
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink">
                        {item.reframing}
                      </p>
                      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-linen pt-3">
                        <span className="text-xs font-semibold text-sage-deep">
                          Langkah mikro: {item.microActionTitle}
                        </span>
                        {item.addedToPlanner ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage">
                            <Check className="size-3.5" />
                            Di Perencana
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={promotingId === item.id}
                            onClick={() => handlePromoteToPlanner(item.id)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-sage-tint px-3 py-1 text-[11px] font-semibold text-sage-deep transition-colors hover:bg-sage hover:text-white"
                          >
                            <PlusCircle className="size-3" />
                            <span>Tambah ke Perencana</span>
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
