"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  ArrowRight,
  Brain,
  Check,
  LayoutList,
  Menu,
  RefreshCw,
  ShieldAlert,
  Timer,
  Volume2,
  VolumeX,
  Wind,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DemoLaunchButton } from "@/components/auth/demo-launch-button";
import { EnergyRhythmBars } from "@/components/brand/energy-rhythm-bars";
import { SerevaLogo } from "@/components/brand/sereva-logo";
import { APPLE_EASE, APPLE_SPRING } from "@/components/motion/motion-config";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll";
import { AmbientAudioEngine } from "@/lib/ambient-audio";

gsap.registerPlugin(ScrollTrigger);

interface InteractiveLandingProps {
  isLoggedIn: boolean;
  userFirstName?: string;
}

const PREVIEW_ENERGY = [
  {
    level: 1,
    label: "Lelah",
    rhythm: "Tiap 20 mnt",
    focusMin: "30 mnt",
    breakMin: "15 mnt",
    parked: 2,
    lowMode: true,
  },
  {
    level: 2,
    label: "Rendah",
    rhythm: "Tiap 25 mnt",
    focusMin: "50 mnt",
    breakMin: "16 mnt",
    parked: 2,
    lowMode: true,
  },
  {
    level: 3,
    label: "Stabil",
    rhythm: "Tiap 35 mnt",
    focusMin: "75 mnt",
    breakMin: "14 mnt",
    parked: 1,
    lowMode: false,
  },
  {
    level: 4,
    label: "Jernih",
    rhythm: "Tiap 45 mnt",
    focusMin: "95 mnt",
    breakMin: "20 mnt",
    parked: 0,
    lowMode: false,
  },
  {
    level: 5,
    label: "Prima",
    rhythm: "Tiap 50 mnt",
    focusMin: "110 mnt",
    breakMin: "20 mnt",
    parked: 0,
    lowMode: false,
  },
] as const;

const CBT_SAMPLES = [
  {
    trigger: "Tekanan tenggat",
    before:
      "Tiga tugas besar jatuh tempo minggu ini dan rasanya semua akan berantakan",
    after:
      "Aku tidak perlu menyelesaikan ketiganya sekaligus. Cukup buka satu bagian terkecil selama 10 menit",
    action: "Tulis 3 poin kerangka utama (10 mnt)",
  },
  {
    trigger: "Perfeksionisme",
    before:
      "Halaman pembuka ini belum cukup rapi, lebih baik ulang dari awal lagi",
    after:
      "Draf pertama memang untuk disempurnakan nanti, bukan hari ini. Kemajuan kecil lebih berguna daripada diam",
    action: "Simpan draf kasar tanpa revisi ulang (10 mnt)",
  },
] as const;

const CAPABILITIES = [
  {
    index: "01",
    name: "Perencana berbasis energi",
    summary:
      "Skala energi 1–5 otomatis menepikan tugas berat saat lelah dan menyisipkan jeda pemulihan di antrean",
    icon: LayoutList,
  },
  {
    index: "02",
    name: "Mode fokus & jeda somatik",
    summary:
      "Timer layar penuh dengan suara ambient lokal, panduan napas 4-4-4-4, dan relaksasi mata 20-20-20",
    icon: Timer,
  },
  {
    index: "03",
    name: "Refleksi kognitif (CBT)",
    summary:
      "Ubah 1–2 kalimat keluhan menjadi sudut pandang seimbang dan satu aksi mikro yang langsung masuk perencana",
    icon: Brain,
  },
  {
    index: "04",
    name: "Analitik risiko burnout",
    summary:
      "Pantau rasio fokus dibanding jeda istirahat, tren energi 7 hari, dan pemicu stres yang paling sering muncul",
    icon: Activity,
  },
] as const;

const BREATH_STEPS = [
  { label: "Tarik napas pelan", scale: 1.18 },
  { label: "Tahan lembut", scale: 1.18 },
  { label: "Hembuskan perlahan", scale: 0.86 },
  { label: "Jeda tenang", scale: 0.86 },
] as const;

export function InteractiveLanding({
  isLoggedIn,
  userFirstName,
}: InteractiveLandingProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [energyIdx, setEnergyIdx] = useState(1);
  const [rainOn, setRainOn] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const [breathIdx, setBreathIdx] = useState(0);
  const [cbtIdx, setCbtIdx] = useState(0);
  const [cbtReframed, setCbtReframed] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<AmbientAudioEngine | null>(null);

  useEffect(() => {
    audioRef.current = new AmbientAudioEngine();
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!breathing) return;
    const id = window.setInterval(() => {
      setBreathIdx((prev) => (prev + 1) % BREATH_STEPS.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [breathing]);

  // GSAP + ScrollTrigger restrained Apple-grade choreography (respects prefers-reduced-motion)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".hero-stagger", {
          y: 14,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        gsap.fromTo(
          ".hero-preview-frame",
          { y: 20, scale: 0.988 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero-preview-frame",
              start: "top 95%",
              end: "top 45%",
              scrub: 0.6,
            },
          },
        );

        gsap.utils.toArray<HTMLElement>(".gsap-reveal").forEach((el) => {
          gsap.from(el, {
            y: 18,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          });
        });
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  function toggleRain() {
    if (!audioRef.current) return;
    if (rainOn) {
      audioRef.current.setSound("none", 0.35);
      setRainOn(false);
    } else {
      audioRef.current.setSound("rain", 0.35);
      setRainOn(true);
    }
  }

  const currentEnergy = PREVIEW_ENERGY[energyIdx];
  const currentCbt = CBT_SAMPLES[cbtIdx];
  const currentBreath = BREATH_STEPS[breathIdx];

  const previewRows = currentEnergy.lowMode
    ? [
        {
          id: "script",
          rank: "#1",
          title: "Tulis 3 poin alur cerita skrip demo",
          load: "Beban ringan",
          dot: "bg-sage",
          mins: "10 mnt",
          isBreak: false,
          parked: false,
        },
        {
          id: "break",
          rank: "",
          title: "Jeda pernapasan 4-4-4-4 & relaksasi mata",
          load: "Jeda pemulihan",
          dot: "bg-sage",
          mins: "8 mnt",
          isBreak: true,
          parked: false,
        },
        {
          id: "arch",
          rank: "",
          title: "Susun laporan arsitektur & uji beban API",
          load: "Diparkir hingga energi ≥ 4/5",
          dot: "bg-terracotta",
          mins: "45 mnt",
          isBreak: false,
          parked: true,
        },
      ]
    : [
        {
          id: "arch",
          rank: "#1",
          title: "Susun laporan arsitektur & uji beban API",
          load: "Beban berat",
          dot: "bg-terracotta",
          mins: "45 mnt",
          isBreak: false,
          parked: false,
        },
        {
          id: "break",
          rank: "",
          title: "Jeda regangkan bahu & aturan mata 20-20-20",
          load: "Jeda pemulihan",
          dot: "bg-sage",
          mins: "10 mnt",
          isBreak: true,
          parked: false,
        },
        {
          id: "script",
          rank: "#2",
          title: "Tulis 3 poin alur cerita skrip demo",
          load: "Beban ringan",
          dot: "bg-sage",
          mins: "10 mnt",
          isBreak: false,
          parked: false,
        },
      ];

  return (
    <SmoothScrollProvider>
      <div
        ref={rootRef}
        className="flex min-h-dvh flex-col bg-canvas text-ink"
      >
        <a
          href="#hero-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-sage focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Lompat ke konten utama
        </a>

        {/* Apple Liquid Glass Functional Navigation Bar */}
        <header className="liquid-glass sticky top-0 z-30 border-x-0 border-t-0">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
            <div className="flex items-center gap-8">
              <Link
                href="/"
                className="rounded-lg transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <SerevaLogo />
              </Link>
              <nav
                aria-label="Navigasi utama"
                className="hidden items-center gap-6 text-sm text-ink-soft md:flex"
              >
                <a
                  href="#interaktif"
                  className="transition-colors duration-150 hover:text-ink"
                >
                  Cara kerja
                </a>
                <a
                  href="#fitur"
                  className="transition-colors duration-150 hover:text-ink"
                >
                  Fitur
                </a>
                <a
                  href="#sdg3"
                  className="transition-colors duration-150 hover:text-ink"
                >
                  SDG 3
                </a>
              </nav>
            </div>

            <div className="hidden items-center gap-4 md:flex">
              {isLoggedIn ? (
                <Link
                  href="/workspace"
                  className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-sage px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep"
                >
                  <span>Ruang kerja ({userFirstName})</span>
                  <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-medium text-ink-soft transition-colors duration-150 hover:text-ink"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex h-9 items-center rounded-[10px] bg-sage px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep"
                  >
                    Daftar gratis
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink-soft hover:bg-subtle md:hidden"
            >
              {mobileMenuOpen ? (
                <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
              ) : (
                <Menu aria-hidden="true" className="size-5" strokeWidth={1.5} />
              )}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen ? (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: APPLE_EASE }}
                className="border-t border-linen bg-surface px-6 py-4 md:hidden"
              >
                <nav className="flex flex-col gap-3 text-sm text-ink-soft">
                  <a
                    href="#interaktif"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 hover:text-ink"
                  >
                    Cara kerja
                  </a>
                  <a
                    href="#fitur"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 hover:text-ink"
                  >
                    Fitur
                  </a>
                  <a
                    href="#sdg3"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1.5 hover:text-ink"
                  >
                    SDG 3
                  </a>
                  <div className="mt-2 flex items-center gap-3 border-t border-linen pt-3">
                    <Link
                      href="/login"
                      className="text-sm font-medium text-ink-soft"
                    >
                      Masuk
                    </Link>
                    <Link
                      href="/register"
                      className="inline-flex h-10 items-center rounded-[10px] bg-sage px-4 text-sm font-medium text-white"
                    >
                      Daftar gratis
                    </Link>
                  </div>
                </nav>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>

        {/* SCENE HERO — Seamless calm green mist blend + GSAP stagger + rising live workspace */}
        <section
          id="hero-content"
          className="relative overflow-hidden border-b border-linen bg-canvas"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[560px] select-none sm:h-[640px]"
          >
            <Image
              src="/images/sereva-scene-hero.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-right opacity-90"
            />
            <div
              className="absolute inset-0 bg-[#f3f6f1]/80 sm:bg-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, #f3f6f1 0%, rgba(243,246,241,0.93) 40%, rgba(243,246,241,0.24) 70%, rgba(243,246,241,0.06) 100%)",
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-48"
              style={{
                background:
                  "linear-gradient(180deg, rgba(243,246,241,0) 0%, #f3f6f1 100%)",
              }}
            />
          </div>

          <div className="relative mx-auto max-w-6xl px-6 pt-16 sm:pt-24 lg:pt-28">
            <div className="max-w-[36rem]">
              <h1 className="hero-stagger text-[40px] leading-[1.05] font-medium tracking-[-0.03em] text-ink sm:text-[56px] lg:text-[64px]">
                Ruang kerja yang mengikuti energimu
              </h1>
              <p className="hero-stagger mt-5 text-[18px] leading-[1.55] font-normal text-ink-soft sm:text-[20px]">
                Atur prioritas tugas sesuai energi mental, jaga fokus dengan
                jeda somatik, dan urai kewalahan lewat CBT
              </p>

              <div className="hero-stagger mt-8 flex flex-wrap items-start gap-3">
                {isLoggedIn ? (
                  <Link
                    href="/workspace"
                    className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-sage px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep"
                  >
                    <span>Lanjut ke ruang kerja</span>
                    <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
                  </Link>
                ) : (
                  <>
                    <DemoLaunchButton
                      variant="primary"
                      label="Coba ruang kerja demo"
                      className="!h-12"
                    />
                    <Link
                      href="/register"
                      className="inline-flex h-12 items-center rounded-[10px] border border-linen-strong bg-surface/95 px-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-subtle"
                    >
                      Buat akun gratis
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Rising Interactive Product Preview */}
            <div className="hero-preview-frame mt-14 sm:mt-16">
              <div className="calm-floating overflow-hidden rounded-t-[20px] border-b-0">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linen bg-subtle px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="size-2.5 rounded-full bg-linen-strong" />
                      <span className="size-2.5 rounded-full bg-linen-strong" />
                      <span className="size-2.5 rounded-full bg-linen-strong" />
                    </div>
                    <span className="font-mono text-xs text-ink-muted">
                      sereva.app/workspace
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={toggleRain}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-linen bg-surface px-3 text-xs font-medium text-ink-soft transition-colors duration-150 hover:bg-canvas hover:text-ink"
                  >
                    {rainOn ? (
                      <Volume2 aria-hidden="true" className="size-3.5 text-sage" strokeWidth={1.5} />
                    ) : (
                      <VolumeX aria-hidden="true" className="size-3.5 text-ink-muted" strokeWidth={1.5} />
                    )}
                    <span>
                      {rainOn ? "Suara hujan aktif" : "Coba suara hujan"}
                    </span>
                  </button>
                </div>

                <div className="grid lg:grid-cols-12">
                  <div className="hidden border-r border-linen bg-subtle/55 p-4 lg:col-span-3 lg:flex lg:flex-col lg:justify-between">
                    <div>
                      <div className="px-2 pb-4">
                        <SerevaLogo />
                      </div>
                      <p className="mb-2 px-2 text-xs text-ink-muted">
                        Ruang kerja
                      </p>
                      <div className="flex flex-col gap-1 text-sm">
                        <div className="flex h-9 items-center gap-2.5 rounded-lg border border-linen bg-surface px-2.5 font-medium text-ink">
                          <LayoutList aria-hidden="true" className="size-4 text-sage" strokeWidth={1.5} />
                          <span>Perencana</span>
                        </div>
                        <div className="flex h-9 items-center gap-2.5 px-2.5 text-ink-soft">
                          <Timer aria-hidden="true" className="size-4 text-ink-muted" strokeWidth={1.5} />
                          <span>Fokus</span>
                        </div>
                        <div className="flex h-9 items-center gap-2.5 px-2.5 text-ink-soft">
                          <Brain aria-hidden="true" className="size-4 text-ink-muted" strokeWidth={1.5} />
                          <span>Refleksi CBT</span>
                        </div>
                        <div className="flex h-9 items-center gap-2.5 px-2.5 text-ink-soft">
                          <Activity aria-hidden="true" className="size-4 text-ink-muted" strokeWidth={1.5} />
                          <span>Analitik</span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-linen bg-surface p-3 text-xs text-ink-muted">
                      Pelindung burnout aktif saat energi 1–2
                    </div>
                  </div>

                  {/* Interactive Preview Area with Apple Segmented Spring & Gliding Task Reorder */}
                  <div className="p-6 lg:col-span-9">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-linen pb-5">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <EnergyRhythmBars level={currentEnergy.level} />
                          <span className="text-xs text-ink-muted">
                            Coba klik tingkat energimu sekarang
                          </span>
                        </div>
                        <p className="mt-1.5 text-lg font-medium text-ink tabular-nums">
                          {currentEnergy.level}/5 — Energi {currentEnergy.label}
                        </p>
                      </div>

                      <div
                        role="radiogroup"
                        aria-label="Coba tingkat energi pada pratinjau"
                        className="inline-flex gap-1 rounded-[11px] bg-subtle p-1"
                      >
                        {PREVIEW_ENERGY.map((item, idx) => {
                          const selected = energyIdx === idx;
                          const pillBg =
                            item.level <= 2
                              ? "bg-terracotta"
                              : item.level === 3
                                ? "bg-amber-warm"
                                : "bg-sage";
                          return (
                            <button
                              key={item.level}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setEnergyIdx(idx)}
                              className={`relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 font-mono text-xs font-medium tabular-nums transition-colors duration-150 ${
                                selected
                                  ? "text-white"
                                  : "text-ink-soft hover:text-ink"
                              }`}
                            >
                              {selected ? (
                                <motion.span
                                  layoutId="hero-energy-pill"
                                  transition={APPLE_SPRING}
                                  className={`absolute inset-0 rounded-lg ${pillBg}`}
                                />
                              ) : null}
                              <span className="relative z-10">{item.level}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-y divide-linen border-b border-linen py-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                      <div className="pr-4 pb-3 sm:pb-0">
                        <p className="text-xs text-ink-muted">Ritme jeda</p>
                        <p className="mt-1 font-mono text-base font-medium text-ink tabular-nums">
                          {currentEnergy.rhythm}
                        </p>
                      </div>
                      <div className="pb-3 sm:px-4 sm:pb-0">
                        <p className="text-xs text-ink-muted">Rencana fokus</p>
                        <p className="mt-1 font-mono text-base font-medium text-ink tabular-nums">
                          {currentEnergy.focusMin}
                        </p>
                      </div>
                      <div className="pt-3 pr-4 sm:px-4 sm:pt-0">
                        <p className="text-xs text-ink-muted">Jeda pemulihan</p>
                        <p className="mt-1 font-mono text-base font-medium text-sage tabular-nums">
                          {currentEnergy.breakMin}
                        </p>
                      </div>
                      <div className="pt-3 sm:pl-4 sm:pt-0">
                        <p className="text-xs text-ink-muted">Tugas diparkir</p>
                        <p className="mt-1 font-mono text-base font-medium text-terracotta tabular-nums">
                          {currentEnergy.parked} tugas
                        </p>
                      </div>
                    </div>

                    {/* Smoothly Gliding Task Rows */}
                    <div className="divide-y divide-linen pt-2">
                      {previewRows.map((row) => (
                        <motion.div
                          key={row.id}
                          layout
                          transition={APPLE_SPRING}
                          className={`flex items-center justify-between gap-4 py-3.5 ${
                            row.isBreak
                              ? "mx-[-24px] bg-sage-tint/65 px-6"
                              : row.parked
                                ? "opacity-75"
                                : ""
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {row.isBreak ? (
                              <Wind aria-hidden="true" className="size-4 shrink-0 text-sage" strokeWidth={1.5} />
                            ) : row.parked ? (
                              <ShieldAlert aria-hidden="true" className="size-4 shrink-0 text-terracotta" strokeWidth={1.5} />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="size-4 shrink-0 rounded-[5px] border border-linen-strong bg-surface"
                              />
                            )}
                            <div className="min-w-0">
                              <p
                                className={`truncate text-sm font-medium ${
                                  row.parked
                                    ? "text-ink-soft line-through decoration-terracotta/50"
                                    : row.isBreak
                                      ? "text-sage-deep"
                                      : "text-ink"
                                }`}
                              >
                                {row.rank ? (
                                  <span className="mr-2 font-mono text-xs font-normal text-ink-muted">
                                    {row.rank}
                                  </span>
                                ) : null}
                                {row.title}
                              </p>
                              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-ink-muted">
                                <span
                                  aria-hidden="true"
                                  className={`size-1.5 rounded-full ${row.dot}`}
                                />
                                {row.load}
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 font-mono text-xs text-ink-soft tabular-nums">
                            {row.mins}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6">
          {/* Interactive Interventions — Asymmetric 7/5 Split */}
          <section id="interaktif" className="gsap-reveal py-20 sm:py-24">
            <div className="max-w-xl">
              <h2 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink sm:text-[32px]">
                Dua intervensi cepat saat fokus mulai goyah
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Coba langsung panduan napas somatik dan reframing CBT tanpa
                perlu daftar akun
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              <article className="sanctuary-backdrop flex flex-col justify-between rounded-2xl border border-[rgba(235,242,237,0.1)] p-6 text-[#ebf2ed] sm:p-8 lg:col-span-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#9cb2a6]">
                      Mode fokus &amp; somatik
                    </p>
                    <h3 className="mt-1 text-xl font-medium text-[#ebf2ed]">
                      Jeda pernapasan kotak 4-4-4-4
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#82998d] tabular-nums">
                    60 dtk
                  </span>
                </div>

                <div className="my-8 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
                  <div className="relative flex size-40 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 160 160" className="size-full" aria-hidden="true">
                      <circle
                        cx="80"
                        cy="80"
                        r="68"
                        fill="none"
                        stroke="rgba(235,242,237,0.1)"
                        strokeWidth="2"
                      />
                      <motion.g
                        animate={{
                          scale: breathing ? currentBreath.scale : 1,
                        }}
                        transition={{ duration: 3.2, ease: APPLE_EASE }}
                        style={{ originX: "80px", originY: "80px" }}
                      >
                        <circle
                          cx="80"
                          cy="80"
                          r="48"
                          fill="rgba(76,195,138,0.14)"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="30"
                          fill="rgba(76,195,138,0.24)"
                        />
                      </motion.g>
                    </svg>
                    <Wind
                      aria-hidden="true"
                      className="absolute size-5 text-[#ebf2ed]"
                      strokeWidth={1.5}
                    />
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <p className="text-lg font-medium text-[#ebf2ed]">
                      {breathing
                        ? currentBreath.label
                        : "Tekan mulai untuk mencoba satu siklus napas"}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#9cb2a6]">
                      Di dalam ruang kerja, panduan ini otomatis muncul di akhir
                      sesi fokus atau saat kamu menekan tombol Lagi kewalahan.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => setBreathing((b) => !b)}
                        className="inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-[#ebf2ed] px-4 text-sm font-medium text-[#111c17] transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-white"
                      >
                        {breathing ? "Berhenti" : "Mulai napas"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>

              <article className="calm-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-ink-muted">Refleksi CBT mikro</p>
                    <button
                      type="button"
                      onClick={() => {
                        setCbtIdx((i) => (i + 1) % CBT_SAMPLES.length);
                        setCbtReframed(false);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink-muted transition-colors duration-150 hover:text-ink"
                    >
                      <RefreshCw aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                      <span>Ganti contoh</span>
                    </button>
                  </div>

                  <h3 className="mt-1 text-xl font-medium text-ink">
                    {currentCbt.trigger}
                  </h3>

                  <div className="mt-5 rounded-xl border border-linen bg-canvas p-4">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${cbtIdx}-${cbtReframed}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2, ease: APPLE_EASE }}
                      >
                        <p
                          className={`text-xs font-medium ${
                            cbtReframed ? "text-sage" : "text-terracotta"
                          }`}
                        >
                          {cbtReframed
                            ? "Sudut pandang lebih seimbang"
                            : "Pikiran saat kewalahan"}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-ink">
                          &ldquo;
                          {cbtReframed ? currentCbt.after : currentCbt.before}
                          &rdquo;
                        </p>

                        {cbtReframed ? (
                          <div className="mt-3 flex items-center gap-2 border-t border-linen pt-3 text-xs font-medium text-sage">
                            <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
                            <span>Aksi mikro: {currentCbt.action}</span>
                          </div>
                        ) : null}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setCbtReframed((r) => !r)}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-[10px] bg-sage px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-sage-deep"
                  >
                    {cbtReframed
                      ? "Lihat pikiran awal"
                      : "Urai pikiran sekarang"}
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* Four Pillars Hairline Index */}
          <section id="fitur" className="gsap-reveal border-t border-linen py-20 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
                  Satu alur dari cek energi hingga pemulihan
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  Keempat bagian saling terhubung di satu tab browser tanpa
                  ekstensi tambahan
                </p>
              </div>

              <div className="divide-y divide-linen border-y border-linen lg:col-span-8">
                {CAPABILITIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.index}
                      className="grid gap-4 py-6 sm:grid-cols-12 sm:items-baseline"
                    >
                      <div className="flex items-center gap-3 sm:col-span-5">
                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                          {item.index}
                        </span>
                        <Icon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-sage"
                          strokeWidth={1.5}
                        />
                        <h3 className="text-sm font-medium text-ink">
                          {item.name}
                        </h3>
                      </div>
                      <p className="text-sm leading-relaxed text-ink-soft sm:col-span-7">
                        {item.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Closing Band */}
          <section id="sdg3" className="gsap-reveal pb-20 sm:pb-24">
            <div className="sanctuary-backdrop rounded-2xl border border-[rgba(235,242,237,0.1)] p-8 text-[#ebf2ed] sm:p-12">
              <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <p className="text-xs text-[#9cb2a6]">
                    SDG 3 · Good Health and Well-Being
                  </p>
                  <h2 className="mt-2 text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-[#ebf2ed] sm:text-[32px]">
                    Cegah kelelahan digital sebelum menjadi burnout
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#9cb2a6]">
                    Coba ruang kerja lengkap dengan riwayat 7 hari, timer
                    somatik, refleksi CBT, dan grafik risiko burnout langsung di
                    browser.
                  </p>
                </div>

                <DemoLaunchButton
                  variant="inverted"
                  label="Coba ruang kerja demo"
                />
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-linen py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 text-xs text-ink-muted sm:flex-row">
            <p>
              <span className="font-medium text-ink">Sereva</span> — Ruang kerja
              fokus berbasis energi
            </p>
            <p>
              Techcomfest 2027 · Smart Lifestyle &amp; Digital Wellbeing (SDG 3)
            </p>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
