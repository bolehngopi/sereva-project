import { prisma } from "@/lib/prisma";

export const DEMO_ACCOUNT = {
  name: "Nadia Putri (Demo)",
  email: "demo@sereva.app",
  password: "SerevaDemo2027!",
} as const;

function daysAgo(days: number, hour: number, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function minutesAgo(minutes: number): Date {
  return new Date(Date.now() - minutes * 60 * 1000);
}

/**
 * Mengisi 7 hari data sampel kesejahteraan digital yang realistis dalam Bahasa Indonesia
 * agar juri maupun pengguna baru dapat langsung melihat Perencana, Timer, Refleksi CBT,
 * dan Grafik Analitik bekerja penuh.
 */
export async function seedDemoDataForUser(
  userId: string,
  options: { reset?: boolean } = {},
) {
  if (options.reset) {
    await prisma.$transaction([
      prisma.focusSession.deleteMany({ where: { userId } }),
      prisma.cbtReflection.deleteMany({ where: { userId } }),
      prisma.task.deleteMany({ where: { userId } }),
      prisma.energyCheckIn.deleteMany({ where: { userId } }),
    ]);
  } else {
    const existingCount = await prisma.task.count({ where: { userId } });
    if (existingCount > 0) {
      return { seeded: false };
    }
  }

  // 1. Riwayat energi 7 hari (berakhir di 2/5 hari ini agar Pelindung Burnout langsung terlihat)
  await prisma.energyCheckIn.createMany({
    data: [
      {
        userId,
        level: 4,
        note: "Pagi terasa segar setelah tidur cukup",
        recordedAt: daysAgo(6, 9, 0),
      },
      {
        userId,
        level: 4,
        note: "Fokus stabil usai jalan pagi singkat",
        recordedAt: daysAgo(5, 9, 30),
      },
      {
        userId,
        level: 3,
        note: "Jadwal kuliah padat, mulai agak lelah sore hari",
        recordedAt: daysAgo(4, 10, 15),
      },
      {
        userId,
        level: 3,
        note: "Kebut progres proyek tengah minggu",
        recordedAt: daysAgo(3, 9, 45),
      },
      {
        userId,
        level: 2,
        note: "Begadang debugging membuat mata cepat lelah",
        recordedAt: daysAgo(2, 11, 0),
      },
      {
        userId,
        level: 3,
        note: "Sedikit membaik setelah istirahat siang cukup",
        recordedAt: daysAgo(1, 9, 20),
      },
      {
        userId,
        level: 2,
        note: "Minggu penuh tenggat — jaga ritme pelan hari ini",
        recordedAt: minutesAgo(45),
      },
    ],
  });

  // 2. Daftar tugas lintas beban kognitif (Ringan, Sedang, Berat)
  const task1 = await prisma.task.create({
    data: {
      userId,
      title: "Rapikan catatan riset & tutup tab browser yang tidak dipakai",
      notes: "Langkah ringan 15 menit untuk mengurangi kebisingan visual sebelum fokus.",
      cognitiveLoad: "LOW",
      estimatedMinutes: 15,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(1, 14, 0),
    },
  });

  const task2 = await prisma.task.create({
    data: {
      userId,
      title: "Tulis 3 poin alur cerita untuk skrip video demo aplikasi",
      notes: "Ditambahkan dari refleksi CBT untuk memecah kebuntuan perfeksionisme.",
      cognitiveLoad: "LOW",
      estimatedMinutes: 10,
      status: "TODO",
      isMicroAction: true,
      createdAt: minutesAgo(50),
    },
  });

  const task3 = await prisma.task.create({
    data: {
      userId,
      title: "Periksa kerapian tampilan mobile dan kontras warna tombol",
      notes: "Uji di layar HP agar navigasi tetap nyaman dibaca.",
      cognitiveLoad: "MEDIUM",
      estimatedMinutes: 25,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(1, 10, 0),
    },
  });

  const task4 = await prisma.task.create({
    data: {
      userId,
      title: "Susun laporan arsitektur sistem & pengujian beban API lengkap",
      notes: "Tugas analitis berat — paling ideal dikerjakan saat energi 4/5 atau 5/5.",
      cognitiveLoad: "HIGH",
      estimatedMinutes: 45,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(2, 15, 0),
    },
  });

  await prisma.task.create({
    data: {
      userId,
      title: "Buat skenario pengujian migrasi database & skema cadangan",
      notes: "Memerlukan konsentrasi penuh; diparkir sementara bila energi sedang rendah.",
      cognitiveLoad: "HIGH",
      estimatedMinutes: 40,
      status: "TODO",
      isMicroAction: false,
      createdAt: daysAgo(1, 16, 0),
    },
  });

  const completedTask1 = await prisma.task.create({
    data: {
      userId,
      title: "Finalisasi palet warna Calm Botanical & tipografi",
      notes: "Kontras warna lembut diverifikasi nyaman untuk mata.",
      cognitiveLoad: "MEDIUM",
      estimatedMinutes: 30,
      status: "COMPLETED",
      completedAt: daysAgo(2, 14, 30),
      createdAt: daysAgo(3, 9, 0),
    },
  });

  const completedTask2 = await prisma.task.create({
    data: {
      userId,
      title: "Tinjau keselarasan fitur dengan tema SDG 3 Kesehatan Mental",
      notes: "Seluruh fitur inti terhubung ke pencegahan kelelahan digital.",
      cognitiveLoad: "LOW",
      estimatedMinutes: 20,
      status: "COMPLETED",
      completedAt: daysAgo(1, 11, 20),
      createdAt: daysAgo(2, 9, 0),
    },
  });

  // 3. Riwayat sesi fokus, jeda istirahat, dan jeda somatik 7 hari terakhir
  await prisma.focusSession.createMany({
    data: [
      { userId, taskId: completedTask1.id, type: "FOCUS", plannedMinutes: 45, actualSeconds: 2700, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: daysAgo(6, 9, 15), completedAt: daysAgo(6, 10, 0) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 8, actualSeconds: 480, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(6, 10, 0), completedAt: daysAgo(6, 10, 8) },
      { userId, taskId: completedTask1.id, type: "FOCUS", plannedMinutes: 40, actualSeconds: 2400, ambientSound: "brown_noise", interruptedByOverwhelm: false, startedAt: daysAgo(5, 10, 0), completedAt: daysAgo(5, 10, 40) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 10, actualSeconds: 600, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(5, 10, 40), completedAt: daysAgo(5, 10, 50) },
      { userId, taskId: task3.id, type: "FOCUS", plannedMinutes: 35, actualSeconds: 2100, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(4, 13, 0), completedAt: daysAgo(4, 13, 35) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 5, actualSeconds: 300, ambientSound: "none", interruptedByOverwhelm: false, startedAt: daysAgo(4, 13, 35), completedAt: daysAgo(4, 13, 40) },
      { userId, taskId: task4.id, type: "FOCUS", plannedMinutes: 45, actualSeconds: 2700, ambientSound: "brown_noise", interruptedByOverwhelm: false, startedAt: daysAgo(3, 14, 0), completedAt: daysAgo(3, 14, 45) },
      { userId, taskId: task4.id, type: "FOCUS", plannedMinutes: 30, actualSeconds: 1800, ambientSound: "brown_noise", interruptedByOverwhelm: true, startedAt: daysAgo(2, 11, 15), completedAt: daysAgo(2, 11, 45) },
      { userId, taskId: null, type: "SOMATIC_RESET", plannedMinutes: 2, actualSeconds: 120, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: daysAgo(2, 11, 45), completedAt: daysAgo(2, 11, 47) },
      { userId, taskId: completedTask2.id, type: "FOCUS", plannedMinutes: 35, actualSeconds: 2100, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: daysAgo(1, 10, 0), completedAt: daysAgo(1, 10, 35) },
      { userId, taskId: null, type: "BREAK", plannedMinutes: 10, actualSeconds: 600, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: daysAgo(1, 10, 35), completedAt: daysAgo(1, 10, 45) },
      { userId, taskId: task1.id, type: "FOCUS", plannedMinutes: 25, actualSeconds: 1500, ambientSound: "rain", interruptedByOverwhelm: true, startedAt: minutesAgo(38), completedAt: minutesAgo(13) },
      { userId, taskId: null, type: "SOMATIC_RESET", plannedMinutes: 1, actualSeconds: 60, ambientSound: "rain", interruptedByOverwhelm: false, startedAt: minutesAgo(13), completedAt: minutesAgo(12) },
      { userId, taskId: task2.id, type: "BREAK", plannedMinutes: 8, actualSeconds: 480, ambientSound: "forest_wind", interruptedByOverwhelm: false, startedAt: minutesAgo(12), completedAt: minutesAgo(4) },
    ],
  });

  // 4. Riwayat refleksi CBT dalam Bahasa Indonesia
  await prisma.cbtReflection.createMany({
    data: [
      {
        userId,
        triggerCategory: "DEADLINE_PRESSURE",
        complaint:
          "Semua tugas terasa mendekati tenggat dan aku takut tidak sempat menyelesaikan semuanya tepat waktu.",
        thoughtPattern: "Katastrofisasi & Tekanan Mendadak",
        reframing:
          "Melihat jadwal dua minggu sebagai satu krisis tunggal membuat pikiran langsung tegang. Kamu cukup memajukan satu target paling penting hari ini agar ritme tetap terjaga.",
        microActionTitle:
          "Tentukan 2 prioritas utama hari ini dan parkir sisanya sementara",
        source: "ai",
        addedToPlanner: true,
        createdAt: daysAgo(4, 15, 20),
      },
      {
        userId,
        triggerCategory: "INFORMATION_OVERLOAD",
        complaint:
          "Ada lebih dari 20 tab referensi terbuka di browser sampai aku bingung sendiri harus mulai dari mana.",
        thoughtPattern: "Kelumpuhan Analisis & Banjir Informasi",
        reframing:
          "Membuka terlalu banyak perbandingan membuat otak lelah sebelum mulai bekerja. Memilih satu referensi yang cukup baik lalu langsung mencobanya 10 menit jauh lebih efektif.",
        microActionTitle:
          "Tutup semua tab tambahan dan sisakan 1 dokumen acuan utama",
        source: "ai",
        addedToPlanner: true,
        createdAt: daysAgo(3, 16, 10),
      },
      {
        userId,
        triggerCategory: "FATIGUE",
        complaint:
          "Mataku mulai perih dan pikiran berkabut, tapi rasanya bersalah kalau berhenti sebentar dari layar.",
        thoughtPattern: "Rasa Bersalah Saat Kelelahan",
        reframing:
          "Memaksa terus menatap layar saat lelah justru memperbanyak kesalahan dan memperlambat pekerjaan. Jeda somatik singkat 8 menit akan memulihkan fokus jauh lebih cepat.",
        microActionTitle:
          "Lakukan relaksasi mata 60 detik dan minum segelas air jauh dari meja",
        source: "ai",
        addedToPlanner: true,
        createdAt: daysAgo(2, 11, 50),
      },
      {
        userId,
        triggerCategory: "PERFECTIONISM",
        complaint:
          "Aku terus menghapus ulang draf skrip demo karena rasanya pembukaannya belum cukup memukau.",
        thoughtPattern: "Pola Pikir Serba Sempurna",
        reframing:
          "Kerangka awal yang sederhana adalah tahap normal, bukan tanda karya kurang bagus. Menulis tiga poin jujur terlebih dahulu jauh lebih mudah dipoles daripada menatap layar kosong.",
        microActionTitle:
          "Tulis 3 poin alur cerita untuk skrip video demo aplikasi",
        source: "ai",
        addedToPlanner: true,
        createdAt: minutesAgo(55),
      },
    ],
  });

  return { seeded: true };
}
