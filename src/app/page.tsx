import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  Leaf,
  ShieldCheck,
  Sparkles,
  Timer,
  Wind,
} from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { DemoLaunchButton } from "@/components/auth/demo-launch-button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { SerevaLogo } from "@/components/brand/sereva-logo";
import { getServerSession } from "@/lib/session";

async function HeaderAuthActions() {
  const session = await getServerSession();

  if (session?.user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link
          href="/workspace"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-sage px-4 text-sm font-semibold text-white shadow-[0_4px_12px_-4px_rgba(76,112,92,0.5)] transition-colors hover:bg-sage-deep"
        >
          <span>Buka Ruang Kerja</span>
          <ArrowRight className="size-4" />
        </Link>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-oat hover:text-ink"
      >
        Masuk
      </Link>
      <Link
        href="/register"
        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-sage px-4 text-sm font-semibold text-white shadow-[0_4px_12px_-4px_rgba(76,112,92,0.45)] transition-colors hover:bg-sage-deep"
      >
        Daftar Gratis
      </Link>
    </div>
  );
}

async function HeroPrimaryActions() {
  const session = await getServerSession();

  if (session?.user) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/workspace"
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-sage px-6 text-sm font-semibold text-white shadow-[0_6px_18px_-6px_rgba(76,112,92,0.55)] transition-colors hover:bg-sage-deep"
        >
          <span>Lanjutkan ke Ruang Kerja ({session.user.name.split(" ")[0]})</span>
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/workspace/analytics"
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-linen bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-oat"
        >
          Lihat Analitik Burnout
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-3">
      <DemoLaunchButton
        variant="primary"
        label="Coba Ruang Kerja Demo (1-Klik)"
      />
      <Link
        href="/register"
        className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-linen bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-oat"
      >
        <span>Buat Akun Gratis</span>
        <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}

const PILLARS = [
  {
    code: "01",
    title: "Perencana Tugas & Jeda Berbasis Energi",
    description:
      "Cek kondisi energi mentalmu (1–5). Algoritma Sereva otomatis melindungi tugas berat saat kamu lelah dan menyisipkan jeda pemulihan di sela pekerjaan.",
    icon: Leaf,
    badge: "Jadwal Adaptif",
  },
  {
    code: "02",
    title: "Mode Fokus Mendalam & Timer Somatik",
    description:
      "Masuk ke ruang fokus layar penuh dengan suara ambient Web Audio API, panduan animasi napas 60 detik & relaksasi mata, serta tombol darurat \"Lagi Kewalahan\".",
    icon: Timer,
    badge: "Web Audio + SVG",
  },
  {
    code: "03",
    title: "Refleksi Kognitif Cerdas (CBT AI)",
    description:
      "Saat stres memuncak, tuliskan 1–2 kalimat keluhanmu. Dapatkan sudut pandang baru yang lebih tenang beserta 1 langkah mikro yang bisa langsung masuk ke daftar tugas.",
    icon: Brain,
    badge: "Refleksi Mikro",
  },
  {
    code: "04",
    title: "Dashboard Risiko Burnout & Analitik",
    description:
      "Pantau rasio jam fokus berbanding jeda istirahat, tren energi mental 7 hari terakhir, pemicu stres terbanyak, dan skor peringatan dini burnout.",
    icon: Activity,
    badge: "Deteksi Dini",
  },
];

export default function Home() {
  return (
    <div className="botanical-backdrop flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-linen bg-canvas/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="rounded-2xl">
            <SerevaLogo />
          </Link>

          <Suspense
            fallback={
              <div className="h-10 w-36 animate-pulse rounded-xl bg-oat" />
            }
          >
            <HeaderAuthActions />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-20 px-4 py-14 sm:px-6 lg:py-20">
        {/* Hero */}
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sage/20 bg-sage-tint px-4 py-1.5 text-xs font-semibold text-sage-deep">
              <Sparkles className="size-3.5" />
              <span>SDG 3 · Kesehatan Mental &amp; Kesejahteraan Digital</span>
            </div>

            <h1 className="font-serif text-4xl leading-[1.14] font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem]">
              Bekerja selaras dengan{" "}
              <span className="italic text-sage">ritme energi manusiawi.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-soft sm:text-[17px]">
              Kelola energi mental, tuntaskan tugas penting, dan redakan stres
              digital dalam satu ruang kerja aktif di browser — tanpa ekstensi
              rumit, tanpa grafik yang membuat merasa bersalah, tanpa instalasi.
            </p>

            <Suspense
              fallback={
                <div className="h-12 w-64 animate-pulse rounded-2xl bg-oat" />
              }
            >
              <HeroPrimaryActions />
            </Suspense>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-4 text-sage" />
                100% langsung di browser (tanpa instalasi)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-sage" />
                Berbasis psikologi CBT &amp; jeda somatik
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wind className="size-4 text-sage" />
                Data sampel 7 hari siap dicoba
              </span>
            </div>
          </div>

          {/* Kartu Pratinjau Tenang */}
          <div className="lg:col-span-5">
            <div className="calm-card rounded-[30px] p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-linen pb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                    Ritme Energi Hari Ini
                  </p>
                  <p className="mt-1 font-serif text-xl font-semibold text-ink">
                    2 / 5 · Mode Energi Rendah
                  </p>
                </div>
                <span className="rounded-full bg-amber-tint px-3 py-1 text-xs font-semibold text-amber-warm">
                  Pelindung Aktif
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-3.5">
                <div className="rounded-2xl border border-sage/20 bg-sage-tint/75 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-sage-deep">
                      Prioritas #1 · Beban Ringan · Aksi Mikro CBT
                    </span>
                    <span className="font-mono text-xs text-sage-deep">
                      10 mnt
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink">
                    Tulis 3 poin alur cerita untuk skrip video demo
                  </p>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-dashed border-sage/35 bg-canvas/80 px-4 py-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-xl bg-sage-tint text-sage-deep">
                    <Wind className="size-4" />
                  </span>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-ink">
                      Jeda Pernapasan &amp; Relaksasi Mata Otomatis
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      Panduan napas 60 detik + aturan 20-20-20
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-sage-deep">
                    8 mnt
                  </span>
                </div>

                <div className="rounded-2xl border border-terracotta/20 bg-terracotta-tint/65 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-terracotta">
                      Diparkir Sementara Hingga Energi ≥ 4/5
                    </span>
                    <span className="font-mono text-xs text-terracotta">
                      45 mnt
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-ink-soft line-through decoration-terracotta/40">
                    Susun laporan arsitektur sistem &amp; uji beban API
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl bg-oat/70 px-4 py-3 text-xs text-ink-soft">
                <span>Pola Fokus &amp; Pemulihan</span>
                <span className="font-mono font-semibold text-ink">
                  25 mnt fokus · 8 mnt jeda
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Pilar Utama */}
        <section className="flex flex-col gap-9">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-sage uppercase">
              Empat Pilar Terpadu
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Pendamping kerja aktif untuk produktivitas yang berkelanjutan.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.code}
                  className="calm-card flex flex-col justify-between rounded-[28px] p-7 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-sage/15 bg-sage-tint text-sage-deep">
                        <Icon className="size-5" />
                      </span>
                      <span className="rounded-full bg-oat/80 px-3.5 py-1 text-xs font-semibold text-ink-soft">
                        {pillar.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 font-serif text-xl font-semibold text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-linen pt-4 text-xs font-medium text-ink-muted">
                    <span>Pilar {pillar.code}</span>
                    <span className="text-sage-deep">Terintegrasi di Ruang Kerja</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bagian SDG 3 */}
        <section className="sanctuary-backdrop rounded-[32px] border border-sage/20 p-8 text-[#f4f1ea] shadow-md sm:p-11">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#a5c6b2] uppercase">
                Mendukung Tujuan Pembangunan Berkelanjutan (SDG 3)
              </p>
              <h2 className="mt-2.5 font-serif text-2xl font-semibold sm:text-3xl">
                Mencegah kelelahan digital sebelum berubah menjadi burnout.
              </h2>
              <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#d2dfd7] sm:text-base">
                Mahasiswa dan pekerja digital jarang tumbang karena satu hari
                yang sibuk — burnout tumbuh ketika beban kerja berat terus
                dipaksakan di saat energi rendah tanpa ruang regulasi emosi.
                Sereva menyatukan perencanaan energi, fokus tenang, dan
                pertolongan pertama stres dalam satu tab browser.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <DemoLaunchButton
                variant="secondary"
                label="Coba Alur Demo Sekarang"
                className="w-full lg:w-auto"
              />
              <p className="text-xs text-[#a5bdb0]">
                Langsung terisi riwayat 7 hari &amp; analitik hidup
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-linen bg-canvas/70 py-7">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-ink-muted sm:flex-row sm:px-6">
          <p>
            <strong className="font-semibold text-ink">Sereva</strong> · Ruang
            Kerja Aktif Kesejahteraan Digital
          </p>
          <p>
            Web Application Competition Techcomfest 2027 · Smart Lifestyle &amp;
            Digital Wellbeing (SDG 3)
          </p>
        </div>
      </footer>
    </div>
  );
}
