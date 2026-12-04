"use client";

import {
  Activity,
  AlertTriangle,
  BatteryMedium,
  Brain,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BurnoutAnalyticsSummary } from "@/lib/analytics-engine";

export function BurnoutAnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<BurnoutAnalyticsSummary | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/analytics", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat data analitik.");
      const data = (await res.json()) as { analytics: BurnoutAnalyticsSummary };
      setAnalytics(data.analytics);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Tidak dapat memuat analitik.",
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
        if (!res.ok) throw new Error("Gagal memuat data analitik.");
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
            err instanceof Error ? err.message : "Tidak dapat memuat analitik.",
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

  async function handleLoadDemoData(reset: boolean) {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/demo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset }),
      });
      if (!res.ok) throw new Error("Gagal memuat data sampel.");
      await loadAnalytics();
      setNotice(
        reset
          ? "Data sampel 7 hari berhasil disegarkan untuk Perencana, Timer, Refleksi CBT, dan Analitik."
          : "Data sampel 7 hari berhasil dimuat agar kamu bisa langsung melihat grafik tren.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui data sampel.",
      );
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-7">
        <div className="calm-card h-48 animate-pulse rounded-[28px]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((k) => (
            <div key={k} className="calm-card h-28 animate-pulse rounded-3xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="calm-card h-80 animate-pulse rounded-[28px]" />
          <div className="calm-card h-80 animate-pulse rounded-[28px]" />
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="rounded-[28px] border border-terracotta/25 bg-terracotta-tint p-6 text-sm text-terracotta">
        {error || "Data analitik belum bisa dimuat."}
      </div>
    );
  }

  const riskTone =
    analytics.burnoutRisk.level === "Tinggi"
      ? {
          card: "border-terracotta/25 bg-terracotta-tint/65",
          badge: "bg-terracotta text-white",
          scoreText: "text-terracotta",
          icon: AlertTriangle,
        }
      : analytics.burnoutRisk.level === "Sedang"
        ? {
            card: "border-amber-warm/25 bg-amber-tint/70",
            badge: "bg-amber-warm text-white",
            scoreText: "text-amber-warm",
            icon: Activity,
          }
        : {
            card: "border-sage/25 bg-sage-tint/70",
            badge: "bg-sage text-white",
            scoreText: "text-sage-deep",
            icon: ShieldCheck,
          };

  const RiskIcon = riskTone.icon;

  return (
    <div className="flex flex-col gap-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
            Dashboard Risiko Burnout &amp; Analitik Fokus
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-ink">
            Ritme kognitif 7 hari &amp; sinyal dini kelelahan.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={() => handleLoadDemoData(analytics.hasData)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-sage/25 bg-sage-tint px-4 py-2.5 text-xs font-semibold text-sage-deep transition-colors hover:bg-[#dce8df] disabled:opacity-60"
          >
            {analytics.hasData ? (
              <RefreshCw className="size-3.5" />
            ) : (
              <Sparkles className="size-3.5" />
            )}
            <span>
              {seeding
                ? "Memperbarui data…"
                : analytics.hasData
                  ? "Segarkan Data Demo 7 Hari"
                  : "Muat Data Demo 7 Hari"}
            </span>
          </button>

          <Link
            href="/workspace"
            className="inline-flex items-center rounded-xl border border-linen bg-surface px-4 py-2.5 text-xs font-semibold text-ink-soft hover:bg-oat hover:text-ink"
          >
            Kembali ke Perencana
          </Link>
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="rounded-2xl border border-sage/25 bg-sage-tint px-5 py-3.5 text-sm font-medium text-sage-deep"
        >
          {notice}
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

      {/* Kartu Peringatan Dini Risiko Burnout */}
      <section className={`rounded-[28px] border p-6 sm:p-7 ${riskTone.card}`}>
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="flex items-center gap-5 lg:col-span-4">
            <div className="flex size-24 shrink-0 flex-col items-center justify-center rounded-3xl border border-linen bg-surface shadow-xs">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${riskTone.scoreText}`}
              >
                {analytics.burnoutRisk.score}
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
                / 100 Risiko
              </span>
            </div>

            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${riskTone.badge}`}
              >
                <RiskIcon className="size-3.5" />
                Risiko Burnout {analytics.burnoutRisk.level}
              </span>
              <h2 className="mt-2.5 font-serif text-lg leading-snug font-semibold text-ink">
                {analytics.burnoutRisk.headline}
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            <div className="rounded-2xl border border-linen bg-surface/92 p-4.5">
              <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                Sinyal yang Terdeteksi
              </p>
              <ul className="mt-2.5 flex flex-col gap-2 text-xs leading-relaxed text-ink-soft">
                {analytics.burnoutRisk.signals.map((signal) => (
                  <li key={signal} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sage" />
                    <span>{signal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-linen bg-surface/92 p-4.5">
              <p className="text-[11px] font-bold tracking-wider text-sage-deep uppercase">
                Saran Penyesuaian
              </p>
              <ul className="mt-2.5 flex flex-col gap-2 text-xs leading-relaxed text-ink">
                {analytics.burnoutRisk.recommendations.map((rec) => (
                  <li key={rec} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-sage" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Kartu Ringkasan KPI */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="calm-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Fokus 7 Hari</span>
            <Clock className="size-4 text-sage" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.focusMinutes}
            <span className="ml-1 text-sm font-medium text-ink-muted">mnt</span>
          </p>
          <p className="mt-1.5 text-xs text-ink-muted">
            {analytics.totals.completedTasks} tugas telah dituntaskan
          </p>
        </div>

        <div className="calm-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Rasio Pemulihan</span>
            <Wind className="size-4 text-sage" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.recoveryRatioPercent}%
          </p>
          <p className="mt-1.5 text-xs text-ink-muted">
            {analytics.totals.breakMinutes} mnt jeda · target ideal ≥ 15%
          </p>
        </div>

        <div className="calm-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Rata-Rata Energi</span>
            <BatteryMedium className="size-4 text-amber-warm" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.avgEnergy !== null
              ? `${analytics.totals.avgEnergy}/5`
              : "—"}
          </p>
          <p className="mt-1.5 text-xs text-ink-muted">
            {analytics.totals.openHighLoadTasks} tugas berat belum selesai
          </p>
        </div>

        <div className="calm-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs font-semibold">Intervensi Stres</span>
            <Brain className="size-4 text-terracotta" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-ink tabular-nums">
            {analytics.totals.reflectionsCount + analytics.totals.somaticResets}
          </p>
          <p className="mt-1.5 text-xs text-ink-muted">
            {analytics.totals.reflectionsCount} refleksi CBT ·{" "}
            {analytics.totals.somaticResets} jeda somatik
          </p>
        </div>
      </section>

      {/* Grafik Utama */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="calm-card rounded-[28px] p-6 sm:p-7">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Fokus vs. Istirahat (7 Hari Terakhir)
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Perbandingan durasi kerja mendalam dengan jeda istirahat &amp;
              pemulihan somatik.
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.dailySeries}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e3ded2"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#51635b", fontSize: 12 }}
                  axisLine={{ stroke: "#e3ded2" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#768880", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fcfbf7",
                    borderColor: "#e3ded2",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="focusMinutes"
                  name="Fokus Mendalam (mnt)"
                  fill="#4c705c"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="breakMinutes"
                  name="Istirahat & Pemulihan (mnt)"
                  fill="#a6c6b3"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="calm-card rounded-[28px] p-6 sm:p-7">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Tren Energi Mental (Skala 1–5)
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Memantau fluktuasi energi harian terhadap garis stabil (3,0) agar
              kelelahan cepat dikenali.
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={analytics.dailySeries}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c28538" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#c28538" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e3ded2"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#51635b", fontSize: 12 }}
                  axisLine={{ stroke: "#e3ded2" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: "#768880", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine
                  y={3}
                  stroke="#4c705c"
                  strokeDasharray="4 4"
                  label={{
                    value: "Stabil (3)",
                    position: "insideTopRight",
                    fill: "#4c705c",
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fcfbf7",
                    borderColor: "#e3ded2",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="avgEnergy"
                  name="Energi Mental"
                  stroke="#c28538"
                  strokeWidth={2.75}
                  fill="url(#energyFill)"
                  connectNulls
                  dot={{
                    r: 4,
                    fill: "#c28538",
                    stroke: "#fcfbf7",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Frekuensi Pemicu Stres */}
      <section className="calm-card rounded-[28px] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Frekuensi Pemicu Stres (Dari Refleksi CBT)
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Kenali pemicu kognitif yang paling sering menguras energimu agar
              bisa ditangani lebih dini.
            </p>
          </div>
          <Link
            href="/workspace/reframe"
            className="rounded-xl border border-sage/25 bg-sage-tint px-4 py-2 text-xs font-semibold text-sage-deep hover:bg-[#dce8df]"
          >
            + Catat Refleksi CBT Baru
          </Link>
        </div>

        {analytics.triggerFrequency.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-linen-strong bg-canvas/60 px-4 py-8 text-center text-xs text-ink-muted">
            Belum ada pemicu stres yang tercatat dalam 7 hari terakhir. Lakukan{" "}
            <Link
              href="/workspace/reframe"
              className="font-semibold text-sage-deep underline"
            >
              Refleksi CBT Mikro
            </Link>{" "}
            atau klik <strong>Muat Data Demo 7 Hari</strong> di atas.
          </div>
        ) : (
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.triggerFrequency.map((item) => {
              const maxCount = analytics.triggerFrequency[0]?.count || 1;
              const widthPercent = Math.max(
                14,
                Math.round((item.count / maxCount) * 100),
              );
              return (
                <div key={item.category} className="calm-subcard rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {item.label}
                    </span>
                    <span className="rounded-full bg-terracotta-tint px-2.5 py-0.5 font-mono text-xs font-bold text-terracotta">
                      {item.count}x
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-oat">
                    <div
                      className="h-full rounded-full bg-terracotta transition-all"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
