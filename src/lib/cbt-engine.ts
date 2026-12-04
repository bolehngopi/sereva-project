import { z } from "zod";

export const STRESS_CATEGORIES = [
  {
    value: "DEADLINE_PRESSURE",
    label: "Tekanan Tenggat",
    description: "Banyak tenggat waktu datang bersamaan",
  },
  {
    value: "PERFECTIONISM",
    label: "Perfeksionisme",
    description: "Takut hasil kurang sempurna sehingga sulit memulai",
  },
  {
    value: "INFORMATION_OVERLOAD",
    label: "Banjir Informasi",
    description: "Terlalu banyak tab, pesan, atau materi sekaligus",
  },
  {
    value: "FATIGUE",
    label: "Kelelahan Mental",
    description: "Kepala terasa penuh, mata lelah, atau tenaga habis",
  },
  {
    value: "IMPOSTOR_SYNDROME",
    label: "Ragu pada Diri",
    description: "Merasa tertinggal atau meragukan kemampuan sendiri",
  },
  {
    value: "UNCLEAR_DIRECTION",
    label: "Bingung Mulai",
    description: "Tugas terasa besar dan belum jelas langkah awalnya",
  },
] as const;

export type StressCategoryValue = (typeof STRESS_CATEGORIES)[number]["value"];

const cbtResponseSchema = z.object({
  thoughtPattern: z.string().min(2).max(120),
  reframing: z.string().min(10).max(750),
  microActionTitle: z.string().min(4).max(140),
  compassionateNote: z.string().min(4).max(260).optional(),
  estimatedMinutes: z.number().int().min(3).max(20).optional(),
});

export interface CbtReframingResult {
  thoughtPattern: string;
  reframing: string;
  microActionTitle: string;
  compassionateNote: string;
  estimatedMinutes: number;
  source: "ai" | "fallback";
}

const FALLBACK_BY_CATEGORY: Record<
  StressCategoryValue,
  Omit<CbtReframingResult, "source">
> = {
  DEADLINE_PRESSURE: {
    thoughtPattern: "Katastrofisasi & Tekanan Mendadak",
    reframing:
      "Saat banyak tenggat datang bersamaan, otak cenderung menganggap semuanya harus tuntas dalam satu jam ini juga. Padahal menyelesaikan satu potongan kecil yang jelas sudah langsung mengurangi beban dan mengembalikan rasa kendali.",
    microActionTitle:
      "Tulis 3 poin utama saja untuk tugas dengan tenggat paling dekat",
    compassionateNote:
      "Satu langkah tenang selama 10 menit jauh lebih efektif daripada panik memikirkan semuanya.",
    estimatedMinutes: 10,
  },
  PERFECTIONISM: {
    thoughtPattern: "Pola Pikir Serba Sempurna (All-or-Nothing)",
    reframing:
      "Menunggu hasil langsung sempurna membuat otak melihat langkah pertama sebagai ancaman. Draf awal yang masih kasar bukan tanda gagal — justru itu bahan mentah yang jauh lebih mudah diperbaiki daripada halaman kosong.",
    microActionTitle:
      "Buat draf kasar selama 10 menit tanpa mengedit atau menilai hasilnya dulu",
    compassionateNote:
      "Selesai dan bisa dipoles jauh lebih berharga daripada sempurna tapi tidak pernah mulai.",
    estimatedMinutes: 10,
  },
  INFORMATION_OVERLOAD: {
    thoughtPattern: "Kelebihan Muatan Kognitif",
    reframing:
      "Membuka puluhan tab dan catatan sekaligus memaksa memori kerja menampung terlalu banyak hal. Menutup gangguan dan menyisakan satu sumber acuan saja akan langsung menjernihkan pikiran.",
    microActionTitle:
      "Tutup tab yang tidak relevan dan tulis 1 target kecil untuk 15 menit ke depan",
    compassionateNote:
      "Saat ini kamu hanya butuh satu arah yang jelas, bukan semua informasi sekaligus.",
    estimatedMinutes: 5,
  },
  FATIGUE: {
    thoughtPattern: "Rasa Bersalah Saat Energi Habis",
    reframing:
      "Memaksakan tugas berat ketika pikiran sudah lelah justru menurunkan kualitas kerja dan memperdalam burnout. Beralih ke langkah ringan dan memberi tubuh jeda singkat adalah strategi cerdas, bukan kemalasan.",
    microActionTitle:
      "Jauhkan pandangan dari layar 5 menit, minum segelas air, lalu bereskan 1 tugas ringan",
    compassionateNote:
      "Istirahat adalah bagian dari produktivitas yang sehat, bukan penghambatnya.",
    estimatedMinutes: 8,
  },
  IMPOSTOR_SYNDROME: {
    thoughtPattern: "Meremehkan Kemampuan Diri Sendiri",
    reframing:
      "Merasa ragu bukan bukti bahwa kamu tidak mampu — itu tanda wajar bahwa kamu sedang belajar dan mengerjakan hal yang menantang. Anggap langkah berikutnya sebagai eksperimen kecil, bukan ujian nilai dirimu.",
    microActionTitle:
      "Catat 2 hal konkret yang sudah kamu pahami dari tugas ini sebagai pijakan awal",
    compassionateNote:
      "Rasa ingin tahu jauh lebih menenangkan daripada kritik berlebihan pada diri sendiri.",
    estimatedMinutes: 10,
  },
  UNCLEAR_DIRECTION: {
    thoughtPattern: "Kebuntuan Akibat Ketidakjelasan",
    reframing:
      "Menatap tugas yang terlalu besar dan samar memicu otak untuk menunda karena tidak bisa memperkirakan tenaga yang dibutuhkan. Memecahnya menjadi 3 langkah kecil langsung menghilangkan kabut kebingungan.",
    microActionTitle:
      "Pecah tugas besar menjadi 3 sub-langkah kecil berdurasi masing-masing 10 menit",
    compassionateNote:
      "Kejelasan biasanya muncul setelah kita mengambil satu langkah kecil pertama.",
    estimatedMinutes: 10,
  },
};

export function getFallbackReframing(
  category: StressCategoryValue,
): CbtReframingResult {
  const base =
    FALLBACK_BY_CATEGORY[category] ?? FALLBACK_BY_CATEGORY.DEADLINE_PRESSURE;
  return {
    ...base,
    source: "fallback",
  };
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

/**
 * Menghasilkan Cognitive Reframing berbasis CBT + 1 langkah aksi mikro (SER-5).
 * Memanggil endpoint AI server-side (OpenAI-compatible / Groq) dengan validasi JSON Zod
 * serta fallback CBT bawaan dalam bahasa Indonesia agar aplikasi tidak pernah crash.
 */
export async function generateCognitiveReframing(input: {
  triggerCategory: StressCategoryValue;
  complaint: string;
}): Promise<CbtReframingResult> {
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (
    process.env.AI_BASE_URL || "https://api.groq.com/openai/v1"
  ).replace(/\/+$/, "");
  const model = process.env.AI_MODEL || "openai/gpt-oss-120b";

  if (!apiKey) {
    return getFallbackReframing(input.triggerCategory);
  }

  const categoryLabel =
    STRESS_CATEGORIES.find((c) => c.value === input.triggerCategory)?.label ??
    input.triggerCategory;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.45,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: [
              "Kamu adalah pendamping refleksi mikro berbasis Cognitive Behavioral Therapy (CBT) yang hangat, tenang, dan rasional di aplikasi Sereva untuk mahasiswa dan pekerja digital yang mengalami stres layar atau kelelahan mental.",
              "Kembalikan HANYA satu objek JSON yang valid sesuai skema persis berikut (tanpa markdown, tanpa kunci tambahan, semua teks wajib dalam Bahasa Indonesia yang natural dan empatik):",
              "{",
              '  "thoughtPattern": "Nama singkat pola pikir negatif atau distorsi kognitif (2-6 kata dalam Bahasa Indonesia)",',
              '  "reframing": "2-3 kalimat hangat, membumi, dan rasional yang membantu melihat masalah secara lebih seimbang tanpa toxic positivity",',
              '  "microActionTitle": "Satu judul langkah aksi mikro yang sangat konkret berdurasi 5-15 menit untuk langsung ditambahkan ke daftar tugas (diawali kata kerja, maksimal 90 karakter)",',
              '  "compassionateNote": "Satu kalimat penenang singkat yang realistis (maksimal 140 karakter)",',
              '  "estimatedMinutes": 10',
              "}",
              "Gunakan sapaan 'kamu' yang ramah. Jangan memberikan diagnosis medis.",
            ].join("\n"),
          },
          {
            role: "user",
            content: `Kategori pemicu stres: ${categoryLabel}\nKeluhan pengguna: "${input.complaint.trim()}"`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return getFallbackReframing(input.triggerCategory);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const rawContent = payload.choices?.[0]?.message?.content;
    if (!rawContent) {
      return getFallbackReframing(input.triggerCategory);
    }

    const parsedJson = JSON.parse(extractJsonObject(rawContent));
    const validated = cbtResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return getFallbackReframing(input.triggerCategory);
    }

    return {
      thoughtPattern: validated.data.thoughtPattern.trim(),
      reframing: validated.data.reframing.trim(),
      microActionTitle: validated.data.microActionTitle.trim(),
      compassionateNote:
        validated.data.compassionateNote?.trim() ||
        "Satu langkah kecil yang tenang sudah cukup untuk saat ini.",
      estimatedMinutes: validated.data.estimatedMinutes ?? 10,
      source: "ai",
    };
  } catch {
    return getFallbackReframing(input.triggerCategory);
  } finally {
    clearTimeout(timeout);
  }
}
