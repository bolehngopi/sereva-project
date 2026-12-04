import { STRESS_CATEGORIES, type StressCategoryValue } from "./cbt-engine";

export interface DailyWellbeingPoint {
  dateKey: string;
  label: string;
  focusMinutes: number;
  breakMinutes: number;
  avgEnergy: number | null;
  overwhelmCount: number;
}

export interface TriggerFrequencyItem {
  category: StressCategoryValue;
  label: string;
  count: number;
}

export interface BurnoutAnalyticsSummary {
  dailySeries: DailyWellbeingPoint[];
  triggerFrequency: TriggerFrequencyItem[];
  totals: {
    focusMinutes: number;
    breakMinutes: number;
    somaticResets: number;
    completedTasks: number;
    openHighLoadTasks: number;
    reflectionsCount: number;
    overwhelmEvents: number;
    avgEnergy: number | null;
    recoveryRatioPercent: number;
  };
  burnoutRisk: {
    score: number;
    level: "Rendah" | "Sedang" | "Tinggi";
    headline: string;
    signals: string[];
    recommendations: string[];
  };
  hasData: boolean;
}

interface EnergyInput {
  level: number;
  recordedAt: Date;
}

interface SessionInput {
  type: "FOCUS" | "BREAK" | "SOMATIC_RESET";
  actualSeconds: number;
  interruptedByOverwhelm: boolean;
  completedAt: Date;
}

interface ReflectionInput {
  triggerCategory: StressCategoryValue;
  createdAt: Date;
}

interface TaskInput {
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  cognitiveLoad: "LOW" | "MEDIUM" | "HIGH";
  completedAt: Date | null;
}

function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatShortDayId(date: Date): string {
  return date.toLocaleDateString("id-ID", { weekday: "short" });
}

/**
 * Menghitung analitik keseimbangan fokus vs. istirahat 7 hari terakhir,
 * tren energi mental, pemicu stres, dan skor risiko dini burnout (SER-4).
 */
export function computeBurnoutAnalytics(params: {
  energyCheckIns: EnergyInput[];
  focusSessions: SessionInput[];
  reflections: ReflectionInput[];
  tasks: TaskInput[];
  now?: Date;
}): BurnoutAnalyticsSummary {
  const now = params.now ?? new Date();
  const buckets = new Map<
    string,
    {
      dateKey: string;
      label: string;
      focusSeconds: number;
      breakSeconds: number;
      energyValues: number[];
      overwhelmCount: number;
    }
  >();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - offset);
    const key = toLocalDateKey(d);
    buckets.set(key, {
      dateKey: key,
      label: offset === 0 ? "Hari Ini" : formatShortDayId(d),
      focusSeconds: 0,
      breakSeconds: 0,
      energyValues: [],
      overwhelmCount: 0,
    });
  }

  let totalFocusSeconds = 0;
  let totalBreakSeconds = 0;
  let somaticResets = 0;
  let overwhelmEvents = 0;

  for (const s of params.focusSessions) {
    const key = toLocalDateKey(s.completedAt);
    const bucket = buckets.get(key);
    if (s.type === "FOCUS") {
      totalFocusSeconds += s.actualSeconds;
      if (bucket) bucket.focusSeconds += s.actualSeconds;
    } else {
      totalBreakSeconds += s.actualSeconds;
      if (s.type === "SOMATIC_RESET") somaticResets += 1;
      if (bucket) bucket.breakSeconds += s.actualSeconds;
    }
    if (s.interruptedByOverwhelm) {
      overwhelmEvents += 1;
      if (bucket) bucket.overwhelmCount += 1;
    }
  }

  const allEnergyValues: number[] = [];
  for (const e of params.energyCheckIns) {
    allEnergyValues.push(e.level);
    const key = toLocalDateKey(e.recordedAt);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.energyValues.push(e.level);
    }
  }

  const triggerCounts = new Map<StressCategoryValue, number>();
  for (const r of params.reflections) {
    triggerCounts.set(
      r.triggerCategory,
      (triggerCounts.get(r.triggerCategory) ?? 0) + 1,
    );
  }

  const triggerFrequency: TriggerFrequencyItem[] = STRESS_CATEGORIES.map((c) => ({
    category: c.value,
    label: c.label,
    count: triggerCounts.get(c.value) ?? 0,
  }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  const dailySeries: DailyWellbeingPoint[] = Array.from(buckets.values()).map(
    (b) => ({
      dateKey: b.dateKey,
      label: b.label,
      focusMinutes: Math.round(b.focusSeconds / 60),
      breakMinutes: Math.round(b.breakSeconds / 60),
      avgEnergy:
        b.energyValues.length > 0
          ? Number(
              (
                b.energyValues.reduce((acc, v) => acc + v, 0) /
                b.energyValues.length
              ).toFixed(1),
            )
          : null,
      overwhelmCount: b.overwhelmCount,
    }),
  );

  const focusMinutes = Math.round(totalFocusSeconds / 60);
  const breakMinutes = Math.round(totalBreakSeconds / 60);
  const totalActiveMinutes = focusMinutes + breakMinutes;
  const recoveryRatioPercent =
    totalActiveMinutes > 0
      ? Math.round((breakMinutes / totalActiveMinutes) * 100)
      : 0;

  const avgEnergy =
    allEnergyValues.length > 0
      ? Number(
          (
            allEnergyValues.reduce((acc, v) => acc + v, 0) /
            allEnergyValues.length
          ).toFixed(1),
        )
      : null;

  const completedTasks = params.tasks.filter(
    (t) => t.status === "COMPLETED",
  ).length;
  const openHighLoadTasks = params.tasks.filter(
    (t) => t.status !== "COMPLETED" && t.cognitiveLoad === "HIGH",
  ).length;

  const hasData =
    params.energyCheckIns.length > 0 ||
    params.focusSessions.length > 0 ||
    params.reflections.length > 0;

  let score = 18;
  const signals: string[] = [];
  const recommendations: string[] = [];

  if (avgEnergy !== null) {
    if (avgEnergy <= 2.2) {
      score += 34;
      signals.push(
        `Rata-rata energi mental sedang rendah (${avgEnergy}/5) dalam beberapa cek terakhir.`,
      );
      recommendations.push(
        "Biarkan tugas beban berat tetap terlindungi sampai energimu kembali di angka 3/5 atau lebih.",
      );
    } else if (avgEnergy <= 3.1) {
      score += 18;
      signals.push(
        `Rata-rata energi mental berada di kisaran menengah (${avgEnergy}/5).`,
      );
      recommendations.push(
        "Jaga satu jeda pemulihan somatik 8 menit setiap selesai satu sesi kerja mendalam.",
      );
    } else {
      score -= 6;
      signals.push(`Rata-rata energi mental cukup sehat (${avgEnergy}/5).`);
    }
  }

  if (focusMinutes >= 45) {
    if (recoveryRatioPercent < 12) {
      score += 26;
      signals.push(
        `Rasio istirahat masih terlalu tipis (${recoveryRatioPercent}% waktu jeda dibanding ${focusMinutes} mnt fokus).`,
      );
      recommendations.push(
        "Targetkan minimal 15–20% waktu pemulihan menggunakan Timer Somatik di sela sesi fokus.",
      );
    } else if (recoveryRatioPercent < 18) {
      score += 10;
      signals.push(
        `Rasio pemulihan cukup moderat (${recoveryRatioPercent}% keseimbangan jeda).`,
      );
    } else {
      score -= 8;
      signals.push(
        `Ritme fokus dan pemulihan sangat terjaga (${recoveryRatioPercent}% waktu jeda terarah).`,
      );
    }
  }

  if (overwhelmEvents >= 2 || params.reflections.length >= 4) {
    score += 22;
    signals.push(
      `Tercatat ${overwhelmEvents} kali jeda kewalahan dan ${params.reflections.length} refleksi stres minggu ini.`,
    );
    const topTrigger = triggerFrequency[0];
    if (topTrigger) {
      recommendations.push(
        `Pemicu stres paling sering adalah "${topTrigger.label}" — pecah tugas menjadi aksi mikro 10 menit lebih awal.`,
      );
    }
  } else if (overwhelmEvents === 1) {
    score += 10;
    signals.push(
      "1 jeda kewalahan tercatat — langkah bagus karena kamu berhenti sejenak lebih awal.",
    );
  }

  if (openHighLoadTasks >= 3 && (avgEnergy ?? 3) <= 2.8) {
    score += 12;
    signals.push(
      `Ada ${openHighLoadTasks} tugas beban berat yang belum selesai saat energi di bawah 3/5.`,
    );
    recommendations.push(
      "Gunakan Perencana Energi untuk menuntaskan 1–2 tugas ringan dulu sebelum menyentuh tugas berat.",
    );
  }

  score = Math.max(5, Math.min(98, Math.round(score)));

  let level: "Rendah" | "Sedang" | "Tinggi" = "Rendah";
  let headline =
    "Ritme kerja sehat — keseimbangan fokus dan pemulihanmu terjaga dengan baik.";
  if (score >= 65) {
    level = "Tinggi";
    headline =
      "Sinyal dini burnout terdeteksi — utamakan pemulihan dan langkah-langkah kecil hari ini.";
  } else if (score >= 38) {
    level = "Sedang";
    headline =
      "Beban mulai terasa menumpuk — jaga jeda istirahat sebelum kelelahan bertambah.";
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Pertahankan ritme saat ini: lakukan cek energi setiap pagi dan terus gunakan jeda relaksasi mata 60 detik.",
    );
  }

  return {
    dailySeries,
    triggerFrequency,
    totals: {
      focusMinutes,
      breakMinutes,
      somaticResets,
      completedTasks,
      openHighLoadTasks,
      reflectionsCount: params.reflections.length,
      overwhelmEvents,
      avgEnergy,
      recoveryRatioPercent,
    },
    burnoutRisk: {
      score,
      level,
      headline,
      signals:
        signals.length > 0
          ? signals
          : [
              "Catat cek energi dan sesi fokus untuk memunculkan ringkasan risiko burnout pribadimu.",
            ],
      recommendations,
    },
    hasData,
  };
}
