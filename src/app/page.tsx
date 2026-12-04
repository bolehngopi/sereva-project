import {
  Activity,
  ArrowRight,
  Brain,
  Leaf,
  Timer,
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
      <SignOutButton />
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/login"
        className="inline-flex min-h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-oat hover:text-ink"
      >
        Masuk
      </Link>
      <Link
        href="/register"
        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-sage px-4 text-sm font-semibold text-white transition-colors hover:bg-sage-deep"
      >
        Daftar
      </Link>
    </div>
  );
}

async function HeroPrimaryActions() {
  const session = await getServerSession();

  if (session?.user) {
    return (
      <Link
        href="/workspace"
        className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sage px-5 text-sm font-semibold text-white transition-colors hover:bg-sage-deep"
      >
        Lanjutkan, {session.user.name.split(" ")[0]}
        <ArrowRight className="size-4" />
      </Link>
    );
  }

  return (
    <div>
      <DemoLaunchButton
        variant="primary"
        label="Coba demo gratis"
        className="rounded-xl shadow-none"
      />
    </div>
  );
}

const FEATURES = [
  {
    title: "Rencana yang mengikuti energimu",
    description:
      "Atur prioritas dan jeda sesuai kondisi mentalmu hari ini.",
    icon: Leaf,
  },
  {
    title: "Fokus dengan waktu istirahat",
    description:
      "Gunakan timer sederhana, suara ambient, dan panduan napas.",
    icon: Timer,
  },
  {
    title: "Ruang untuk berpikir jernih",
    description:
      "Urai pikiran yang berat menjadi sudut pandang dan langkah kecil.",
    icon: Brain,
  },
  {
    title: "Kenali ritme kerjamu",
    description:
      "Lihat pola fokus, pemulihan, energi, dan pemicu stres.",
    icon: Activity,
  },
];

export default function Home() {
  return (
    <div className="botanical-backdrop flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-linen bg-canvas/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="rounded-xl">
            <SerevaLogo />
          </Link>

          <Suspense
            fallback={<div className="h-10 w-28 animate-pulse rounded-xl bg-oat" />}
          >
            <HeaderAuthActions />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-14 px-4 py-12 sm:px-6 sm:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col items-start gap-5">
            <h1 className="max-w-xl font-serif text-4xl leading-tight font-semibold tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              Kerja lebih tenang,{" "}
              <span className="text-sage">sesuai energimu.</span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-ink-soft">
              Atur tugas, fokus, dan waktu istirahat dalam satu ruang kerja
              sederhana yang membantu menjaga keseimbangan.
            </p>

            <Suspense
              fallback={<div className="h-12 w-56 animate-pulse rounded-xl bg-oat" />}
            >
              <HeroPrimaryActions />
            </Suspense>

          </div>

          <div className="calm-card rounded-3xl p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4 border-b border-linen pb-5">
              <div>
                <p className="text-xs font-medium text-ink-muted">
                  Energi hari ini
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold text-ink">
                  2 <span className="text-base text-ink-muted">/ 5</span>
                </p>
              </div>
              <span className="rounded-full bg-sage-tint px-3 py-1.5 text-xs font-semibold text-sage-deep">
                Rencana disesuaikan
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Berikutnya</span>
                <span>10 menit</span>
              </div>
              <div className="mt-2 rounded-2xl bg-sage-tint/80 p-4">
                <p className="text-sm font-semibold text-ink">
                  Tulis tiga poin untuk skrip video
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  Tugas ringan · Fokus singkat
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-linen px-4 py-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-oat text-sage-deep">
                <Timer className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Jeda pemulihan</p>
                <p className="text-xs text-ink-muted">
                  Napas singkat sebelum lanjut
                </p>
              </div>
              <span className="ml-auto text-xs font-medium text-ink-muted">
                8 mnt
              </span>
            </div>
          </div>
        </section>

        <section>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="calm-card rounded-2xl p-5"
                >
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-sage-tint text-sage-deep">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-linen bg-canvas/70 py-5">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <strong className="font-semibold text-ink">Sereva</strong>
          </p>
          <p>Smart Lifestyle &amp; Digital Wellbeing · SDG 3</p>
        </div>
      </footer>
    </div>
  );
}
