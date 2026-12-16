"use client";

import { CheckCircle2, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EnergyRhythmBars } from "@/components/brand/energy-rhythm-bars";
import { APPLE_EASE, APPLE_SPRING } from "@/components/motion/motion-config";
import type { BurnoutAnalyticsSummary } from "@/lib/analytics-engine";

type ChartView = "focus_break" | "energy";

export function BurnoutAnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<BurnoutAnalyticsSummary | null>(
    null,
  );
  const [chartView, setChartView] = useState<ChartView>("focus_break");
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/analytics", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat data analitik");
      const data = (await res.json()) as { analytics: BurnoutAnalyticsSummary };
      setAnalytics(data.analytics);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Tidak dapat memuat analitik",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchInitial() {
      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        if (!res.ok) throw new Error("Gagal memuat data analitik");
        const data = (await res.json()) as {
          analytics: BurnoutAnalyticsSummary;
        };
        if (active) {
          setAnalytics(data.analytics);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Tidak dapat memuat analitik",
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

  async function handleLoadDemoData() {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/demo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true }),
      });
      if (!res.ok) throw new Error("Gagal memuat data sampel");
      await loadAnalytics();
      setNotice("Data sampel 7 hari berhasil disegarkan");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui data sampel",
      );
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-14 w-64 rounded-xl bg-subtle" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((k) => (
            <div key={k} className="calm-card h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="calm-card h-96 rounded-2xl lg:col-span-8" />
          <div className="calm-card h-96 rounded-2xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="rounded-xl border border-terracotta/25 bg-terracotta-tint p-5 text-sm text-terracotta">
        {error || "Data analitik belum bisa dimuat"}
      </div>
    );
  }

  const riskDot =
    analytics.burnoutRisk.level === "Tinggi"
      ? "bg-terracotta"
      : analytics.burnoutRisk.level === "Sedang"
        ? "bg-amber-warm"
        : "bg-sage";

  const riskScoreColor =
    analytics.burnoutRisk.level === "Tinggi"
      ? "text-terracotta"
      : analytics.burnoutRisk.level === "Sedang"
        ? "text-amber-warm"
        : "text-sage";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen pb-5">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
            Analitik 7 hari terakhir
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Rasio fokus berbanding pemulihan, tren energi, dan sinyal risiko burnout
          </p>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={handleLoadDemoData}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-linen-strong bg-surface px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle disabled:opacity-60"
        >
          <RefreshCw aria-hidden="true" className="size-4 text-ink-muted" strokeWidth={1.5} />
          <span>
            {seeding
              ? "Memperbarui…"
              : analytics.hasData
                ? "Segarkan data 7 hari"
                : "Muat data 7 hari"}
          </span>
        </button>
      </div>

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-sage/20 bg-sage-tint px-4 py-3 text-sm text-sage-deep"
        >
          {notice}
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

      {/* 4 Pure-Number Stat Cards */}
      <section
        aria-label="Ringkasan 7 hari"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="calm-card rounded-xl p-5">
          <p className="text-xs text-ink-muted">Fokus 7 hari</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {analytics.totals.focusMinutes} mnt
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {analytics.totals.completedTasks} tugas dituntaskan
          </p>
        </div>

        <div className="calm-card rounded-xl p-5">
          <p className="text-xs text-ink-muted">Rasio pemulihan</p>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {analytics.totals.recoveryRatioPercent}%
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {analytics.totals.breakMinutes} mnt jeda · target ≥ 15%
          </p>
        </div>

        <div className="calm-card rounded-xl p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-ink-muted">Rata-rata energi</p>
            {analytics.totals.avgEnergy !== null ? (
              <EnergyRhythmBars level={analytics.totals.avgEnergy} />
            ) : null}
          </div>
          <p className="mt-2 font-mono text-[28px] leading-none font-medium text-ink tabular-nums">
            {analytics.totals.avgEnergy !== null
              ? `${analytics.totals.avgEnergy}/5`
              : "—"}
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            {analytics.totals.openHighLoadTasks} tugas berat masih aktif
          </p>
        </div>

        <div className="calm-card rounded-xl p-5">
          <p className="text-xs text-ink-muted">Skor risiko burnout</p>
          <p
            className={`mt-2 font-mono text-[28px] leading-none font-medium tabular-nums ${riskScoreColor}`}
          >
            {analytics.burnoutRisk.score}
            <span className="ml-1 text-sm font-normal text-ink-muted">/100</span>
          </p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-soft">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${riskDot}`} />
            Risiko {analytics.burnoutRisk.level.toLowerCase()}
          </p>
        </div>
      </section>

      {/* Asymmetric Data Layout: 8-Col Primary Chart + 4-Col Bounded Trigger List */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="calm-card rounded-2xl p-6 lg:col-span-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-medium text-ink">
                {chartView === "focus_break"
                  ? "Fokus dibanding istirahat"
                  : "Tren energi mental harian"}
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                {chartView === "focus_break"
                  ? "Menit kerja mendalam dan jeda pemulihan dalam 7 hari terakhir"
                  : "Rata-rata skor energi 1–5 dibanding garis stabil (3,0)"}
              </p>
            </div>

            {/* Apple Spring Segmented Control */}
            <div
              role="group"
              aria-label="Pilih grafik utama"
              className="inline-flex rounded-[11px] bg-subtle p-1"
            >
              {(
                [
                  { id: "focus_break", label: "Fokus & jeda" },
                  { id: "energy", label: "Tren energi" },
                ] as const
              ).map((tab) => {
                const active = chartView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setChartView(tab.id)}
                    className={`relative h-10 cursor-pointer rounded-lg px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage sm:h-8 ${
                      active ? "text-ink" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="analytics-tab-pill"
                        transition={APPLE_SPRING}
                        className="absolute inset-0 rounded-lg bg-surface shadow-[0_1px_2px_rgba(20,38,29,0.08)]"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="img"
            aria-label={
              chartView === "focus_break"
                ? "Grafik menit fokus dan istirahat harian selama tujuh hari"
                : "Grafik rata-rata energi mental harian selama tujuh hari"
            }
            className="h-80 min-h-[320px] w-full"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={chartView}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: APPLE_EASE }}
                className="h-full w-full"
              >
                {chartView === "focus_break" ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart
                      data={analytics.dailySeries}
                      margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(20, 38, 29, 0.08)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{
                          fill: "#597064",
                          fontSize: 12,
                          fontFamily: "var(--font-jetbrains)",
                        }}
                        axisLine={{ stroke: "rgba(20, 38, 29, 0.08)" }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{
                          fill: "#597064",
                          fontSize: 11,
                          fontFamily: "var(--font-jetbrains)",
                        }}
                        axisLine={false}
                        tickLine={false}
                        unit="m"
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fcfdfb",
                          borderColor: "rgba(20, 38, 29, 0.12)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "#14261d",
                        }}
                      />
                      <Bar
                        dataKey="focusMinutes"
                        name="Fokus (mnt)"
                        fill="#1f6b48"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={28}
                      />
                      <Bar
                        dataKey="breakMinutes"
                        name="Jeda (mnt)"
                        fill="#cfded3"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={28}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <AreaChart
                      data={analytics.dailySeries}
                      margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="energyFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#1f6b48"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="95%"
                            stopColor="#1f6b48"
                            stopOpacity={0.01}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(20, 38, 29, 0.08)"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{
                          fill: "#597064",
                          fontSize: 12,
                          fontFamily: "var(--font-jetbrains)",
                        }}
                        axisLine={{ stroke: "rgba(20, 38, 29, 0.08)" }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[1, 5]}
                        ticks={[1, 2, 3, 4, 5]}
                        tick={{
                          fill: "#597064",
                          fontSize: 11,
                          fontFamily: "var(--font-jetbrains)",
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ReferenceLine
                        y={3}
                        stroke="#597064"
                        strokeDasharray="4 4"
                        label={{
                          value: "Stabil (3)",
                          position: "insideTopRight",
                          fill: "#597064",
                          fontSize: 11,
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fcfdfb",
                          borderColor: "rgba(20, 38, 29, 0.12)",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "#14261d",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="avgEnergy"
                        name="Energi mental"
                        stroke="#1f6b48"
                        strokeWidth={2}
                        fill="url(#energyFill)"
                        connectNulls
                        dot={{
                          r: 3.5,
                          fill: "#1f6b48",
                          stroke: "#fcfdfb",
                          strokeWidth: 2,
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-linen pt-3 text-xs text-ink-muted">
            {chartView === "focus_break" ? (
              <>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="size-2.5 rounded-xs bg-sage" />
                  Fokus mendalam (mnt)
                </span>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="size-2.5 rounded-xs bg-[#cfded3]" />
                  Istirahat &amp; somatik (mnt)
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-2.5 rounded-xs bg-sage" />
                Skor energi mental (1–5) · garis putus-putus = batas stabil
              </span>
            )}
          </div>
        </div>

        {/* Bounded Narrow Ranked List (4 cols) */}
        <aside className="calm-card flex flex-col justify-between overflow-hidden rounded-2xl lg:col-span-4">
          <div className="flex flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-linen px-5 py-4">
              <h2 className="text-sm font-medium text-ink">
                Pemicu stres dominan
              </h2>
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                {analytics.totals.reflectionsCount} CBT
              </span>
            </div>

            {analytics.triggerFrequency.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-ink-muted">
                Belum ada pemicu stres tercatat dalam 7 hari terakhir
              </div>
            ) : (
              <div className="serene-scroll max-h-[340px] divide-y divide-linen overflow-y-auto overscroll-contain">
                {analytics.triggerFrequency.map((item, idx) => {
                  const maxCount = analytics.triggerFrequency[0]?.count || 1;
                  const widthPercent = Math.max(
                    12,
                    Math.round((item.count / maxCount) * 100),
                  );
                  return (
                    <div key={item.category} className="px-5 py-4">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-ink">
                          {item.label}
                        </span>
                        <span className="font-mono text-xs text-ink-soft tabular-nums">
                          {item.count}x
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                        <div
                          className={`h-full rounded-full ${
                            idx === 0 ? "bg-terracotta" : "bg-ink-muted/45"
                          }`}
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-linen bg-canvas px-5 py-3.5">
            <Link
              href="/workspace/reframe"
              className="text-xs font-medium text-sage hover:underline"
            >
              Catat refleksi CBT baru
            </Link>
          </div>
        </aside>
      </section>

      {/* Burnout Signals & Actionable Recommendations */}
      <section className="calm-card overflow-hidden rounded-2xl">
        <div className="border-b border-linen px-6 py-4">
          <h2 className="text-base font-medium text-ink">
            {analytics.burnoutRisk.headline}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Ringkasan sinyal kelelahan dan langkah penyesuaian yang disarankan
          </p>
        </div>

        <div className="grid divide-y divide-linen md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="p-6">
            <p className="text-xs font-medium text-ink-muted">
              Sinyal terdeteksi
            </p>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-ink-soft">
              {analytics.burnoutRisk.signals.map((signal) => (
                <li key={signal} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-2 size-1.5 shrink-0 rounded-full ${riskDot}`}
                  />
                  <span>{signal}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-canvas/60 p-6">
            <p className="text-xs font-medium text-sage">Saran penyesuaian</p>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm leading-relaxed text-ink">
              {analytics.burnoutRisk.recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2.5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-sage"
                    strokeWidth={1.5}
                  />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
