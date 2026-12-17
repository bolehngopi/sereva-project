export type CognitiveLoadLevel = "LOW" | "MEDIUM" | "HIGH";
export type TaskStatusValue = "TODO" | "IN_PROGRESS" | "COMPLETED";

export interface PlannerTaskItem {
  id: string;
  title: string;
  notes: string | null;
  dueDate: string | null;
  cognitiveLoad: CognitiveLoadLevel;
  estimatedMinutes: number;
  status: TaskStatusValue;
  isMicroAction: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface EnergyProfile {
  level: number;
  label: string;
  tone: "depleted" | "gentle" | "balanced" | "focused" | "peak";
  summary: string;
  breakIntervalMinutes: number;
  breakDurationMinutes: number;
  maxRecommendedHighLoad: number;
}

export interface ScheduledTaskBlock {
  kind: "TASK";
  id: string;
  task: PlannerTaskItem;
  priorityRank: number;
  rationale: string;
}

export interface ScheduledBreakBlock {
  kind: "BREAK";
  id: string;
  title: string;
  durationMinutes: number;
  breakType: "breathing" | "eye_rest" | "stretch";
  rationale: string;
}

export type ScheduleBlock = ScheduledTaskBlock | ScheduledBreakBlock;

export interface AdaptivePlan {
  profile: EnergyProfile;
  blocks: ScheduleBlock[];
  deferredHighLoad: PlannerTaskItem[];
  totalPlannedFocusMinutes: number;
  totalPlannedBreakMinutes: number;
}

const ENERGY_PROFILES: Record<number, EnergyProfile> = {
  1: {
    level: 1,
    label: "Sangat Lelah",
    tone: "depleted",
    summary:
      "Pikiranmu butuh ruang pulih. Tugas beban berat diparkir sementara agar tidak memicu kelelahan berlebih, sementara langkah ringan dan aksi mikro ditempatkan di urutan teratas dengan jeda setiap 25 menit.",
    breakIntervalMinutes: 25,
    breakDurationMinutes: 10,
    maxRecommendedHighLoad: 0,
  },
  2: {
    level: 2,
    label: "Energi Rendah",
    tone: "gentle",
    summary:
      "Energi mental sedang rendah. Tugas ringan dan aksi mikro dari refleksi CBT diprioritaskan lebih dulu, tugas berat dilindungi sementara, dan jeda pemulihan wajib disisipkan tiap 25 menit.",
    breakIntervalMinutes: 25,
    breakDurationMinutes: 8,
    maxRecommendedHighLoad: 0,
  },
  3: {
    level: 3,
    label: "Ritme Stabil",
    tone: "balanced",
    summary:
      "Kapasitas fokus cukup seimbang hari ini. Tugas beban sedang dan ringan membuka alur kerja, maksimal satu sesi tugas berat dijadwalkan dengan jeda istirahat setiap 35 menit.",
    breakIntervalMinutes: 35,
    breakDurationMinutes: 7,
    maxRecommendedHighLoad: 1,
  },
  4: {
    level: 4,
    label: "Jernih & Fokus",
    tone: "focused",
    summary:
      "Kejernihan mental sedang sangat baik. Tugas berat dengan dampak terbesar ditaruh di awal selagi fokus tajam, diimbangi jeda pemulihan tiap 45 menit.",
    breakIntervalMinutes: 45,
    breakDurationMinutes: 7,
    maxRecommendedHighLoad: 3,
  },
  5: {
    level: 5,
    label: "Energi Prima",
    tone: "peak",
    summary:
      "Energi kognitif berada di puncak. Tugas analitis dan kreatif paling menantang ditempatkan di urutan teratas, sementara tugas ringan menjadi pendingin dengan jeda tiap 45 menit.",
    breakIntervalMinutes: 45,
    breakDurationMinutes: 5,
    maxRecommendedHighLoad: 4,
  },
};

export function getEnergyProfile(rawLevel: number): EnergyProfile {
  const clamped = Math.max(1, Math.min(5, Math.round(rawLevel || 3)));
  return ENERGY_PROFILES[clamped] ?? ENERGY_PROFILES[3];
}

function getTaskScore(task: PlannerTaskItem, energyLevel: number): number {
  const activeBoost = task.status === "IN_PROGRESS" ? 120 : 0;
  const microBoost = task.isMicroAction ? (energyLevel <= 2 ? 90 : 35) : 0;

  if (energyLevel <= 2) {
    const loadWeight: Record<CognitiveLoadLevel, number> = {
      LOW: 80,
      MEDIUM: 40,
      HIGH: 0,
    };
    const shortBoost = task.estimatedMinutes <= 20 ? 15 : 0;
    return activeBoost + microBoost + loadWeight[task.cognitiveLoad] + shortBoost;
  }

  if (energyLevel === 3) {
    const loadWeight: Record<CognitiveLoadLevel, number> = {
      MEDIUM: 75,
      LOW: 60,
      HIGH: 45,
    };
    return activeBoost + microBoost + loadWeight[task.cognitiveLoad];
  }

  const loadWeight: Record<CognitiveLoadLevel, number> = {
    HIGH: 95,
    MEDIUM: 60,
    LOW: 30,
  };
  return activeBoost + microBoost + loadWeight[task.cognitiveLoad];
}

function buildRationale(task: PlannerTaskItem, energyLevel: number): string {
  if (task.status === "IN_PROGRESS") {
    return "Sedang dikerjakan — selesaikan atau jeda dengan rapi agar tidak lelah berpindah konteks.";
  }
  if (task.isMicroAction) {
    return "Aksi mikro dari refleksi CBT — langkah kecil dan konkret untuk membangun momentum.";
  }
  if (energyLevel <= 2) {
    return task.cognitiveLoad === "LOW"
      ? "Beban kognitif ringan — aman diselesaikan selagi energi sedang pulih."
      : "Beban sedang — kerjakan dengan tempo santai dan patuhi jeda istirahat.";
  }
  if (energyLevel === 3) {
    if (task.cognitiveLoad === "HIGH") {
      return "Dibatasi satu blok kerja mendalam saat energi stabil — lanjutkan dengan jeda penuh.";
    }
    return "Selaras dengan ritme stabil tanpa membebani fokus berlebihan.";
  }
  if (task.cognitiveLoad === "HIGH") {
    return "Dijadwalkan saat fokus paling jernih — selesaikan pekerjaan kompleks sebelum lelah.";
  }
  return "Cocok sebagai transisi atau pendingin setelah sesi kerja berat.";
}

const BREAK_ROTATION: Array<{
  title: string;
  breakType: "breathing" | "eye_rest" | "stretch";
  rationale: string;
}> = [
  {
    title: "Pernapasan Kotak & Relaksasi Mata",
    breakType: "breathing",
    rationale:
      "Menurunkan ketegangan sistem saraf dan mengistirahatkan otot mata (aturan 20-20-20).",
  },
  {
    title: "Alihkan Pandangan 20-20-20 & Minum Air",
    breakType: "eye_rest",
    rationale:
      "Mencegah mata kering dan kelelahan visual akibat menatap layar terus-menerus.",
  },
  {
    title: "Peregangan Bahu & Jeda Somatik",
    breakType: "stretch",
    rationale:
      "Melepaskan ketegangan leher, rahang, dan bahu yang menumpuk saat fokus mendalam.",
  },
];

/**
 * Mesin Perencana Tugas & Jeda Berbasis Energi (SER-1).
 * Mengurutkan tugas otomatis sesuai skala energi 1–5, melindungi tugas beban berat
 * saat energi 1–2, dan menyisipkan jeda pemulihan wajib.
 */
export function buildAdaptivePlan(
  tasks: PlannerTaskItem[],
  energyLevel: number,
): AdaptivePlan {
  const profile = getEnergyProfile(energyLevel);
  const openTasks = tasks.filter((t) => t.status !== "COMPLETED");

  const sorted = [...openTasks].sort((a, b) => {
    const scoreDiff =
      getTaskScore(b, profile.level) - getTaskScore(a, profile.level);
    if (scoreDiff !== 0) return scoreDiff;
    return a.estimatedMinutes - b.estimatedMinutes;
  });

  const activeQueue: PlannerTaskItem[] = [];
  const deferredHighLoad: PlannerTaskItem[] = [];
  let highLoadScheduled = 0;

  for (const task of sorted) {
    if (task.cognitiveLoad === "HIGH" && task.status !== "IN_PROGRESS") {
      if (highLoadScheduled >= profile.maxRecommendedHighLoad) {
        deferredHighLoad.push(task);
        continue;
      }
      highLoadScheduled += 1;
    }
    activeQueue.push(task);
  }

  const blocks: ScheduleBlock[] = [];
  let accumulatedWorkMinutes = 0;
  let totalPlannedFocusMinutes = 0;
  let totalPlannedBreakMinutes = 0;
  let breakIndex = 0;

  activeQueue.forEach((task, idx) => {
    blocks.push({
      kind: "TASK",
      id: `task-block-${task.id}`,
      task,
      priorityRank: idx + 1,
      rationale: buildRationale(task, profile.level),
    });

    const duration = Math.max(5, task.estimatedMinutes || 25);
    accumulatedWorkMinutes += duration;
    totalPlannedFocusMinutes += duration;

    const hasMoreTasks = idx < activeQueue.length - 1;
    const shouldInsertBreak =
      accumulatedWorkMinutes >= profile.breakIntervalMinutes ||
      (task.cognitiveLoad === "HIGH" && hasMoreTasks);

    if (shouldInsertBreak) {
      const template = BREAK_ROTATION[breakIndex % BREAK_ROTATION.length];
      blocks.push({
        kind: "BREAK",
        id: `break-block-${idx}`,
        title: template.title,
        durationMinutes: profile.breakDurationMinutes,
        breakType: template.breakType,
        rationale: template.rationale,
      });
      totalPlannedBreakMinutes += profile.breakDurationMinutes;
      accumulatedWorkMinutes = 0;
      breakIndex += 1;
    }
  });

  return {
    profile,
    blocks,
    deferredHighLoad,
    totalPlannedFocusMinutes,
    totalPlannedBreakMinutes,
  };
}
