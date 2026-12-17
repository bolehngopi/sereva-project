"use client";

import {
  Activity,
  Brain,
  CalendarDays,
  HeartPulse,
  LayoutList,
  LogOut,
  Settings,
  Timer,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { SerevaLogo } from "@/components/brand/sereva-logo";
import { APPLE_EASE, APPLE_SPRING } from "@/components/motion/motion-config";
import { authClient } from "@/lib/auth-client";

interface WorkspaceShellProps {
  userName: string;
  userEmail: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  {
    href: "/workspace",
    label: "Perencana",
    mobileLabel: "Perencana",
    icon: LayoutList,
    matchExact: true,
  },
  {
    href: "/workspace/calendar",
    label: "Kalender",
    mobileLabel: "Kalender",
    icon: CalendarDays,
    matchExact: false,
  },
  {
    href: "/workspace/focus",
    label: "Fokus",
    mobileLabel: "Fokus",
    icon: Timer,
    matchExact: false,
  },
  {
    href: "/workspace/reframe",
    label: "Refleksi CBT",
    mobileLabel: "CBT",
    icon: Brain,
    matchExact: false,
  },
  {
    href: "/workspace/analytics",
    label: "Analitik",
    mobileLabel: "Analitik",
    icon: Activity,
    matchExact: false,
  },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function WorkspaceShell({
  userName,
  userEmail,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const isCalendarRoute = pathname.startsWith("/workspace/calendar");

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-sage focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Lompat ke konten utama
      </a>

      {/* Desktop Sidebar — 256px, calm eucalyptus tint, Apple spring active indicator */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-linen bg-subtle/85 p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="flex flex-col">
          <div className="flex h-10 items-center px-2">
            <Link
              href="/workspace"
              className="inline-flex rounded-lg transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
            >
              <SerevaLogo />
            </Link>
          </div>

          <nav aria-label="Navigasi ruang kerja" className="mt-6 flex flex-col">
            <p className="mb-2 px-2 text-xs font-normal text-ink-muted">
              Ruang kerja
            </p>
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.matchExact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                      active
                        ? "font-medium text-ink"
                        : "font-normal text-ink-soft hover:bg-oat/65 hover:text-ink"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="sidebar-active-bg"
                        transition={APPLE_SPRING}
                        className="absolute inset-0 rounded-lg border border-linen bg-surface shadow-[0_1px_2px_rgba(20,38,29,0.05)]"
                      />
                    ) : null}
                    <span className="relative z-10 inline-flex w-4 shrink-0 items-center justify-center">
                      <Icon
                        aria-hidden="true"
                        className={`size-4 ${active ? "text-sage" : "text-ink-muted"}`}
                        strokeWidth={1.5}
                      />
                    </span>
                    <span className="relative z-10 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-linen bg-surface p-4">
            <p className="text-[13px] font-medium text-ink">Merasa kewalahan?</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Berhenti sejenak untuk jeda napas 60 detik
            </p>
            <Link
              href="/workspace/focus?mode=overwhelmed"
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-terracotta/25 bg-terracotta-tint px-3 text-xs font-medium text-terracotta transition-[background-color,transform] duration-150 active:scale-[0.98] hover:bg-[#f2dcd6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
            >
              <HeartPulse aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
              <span>Lagi kewalahan</span>
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-linen px-1 pt-4">
            <Link
              href="/workspace/settings"
              title="Pengaturan profil"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors duration-150 hover:bg-oat/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-sage-tint text-xs font-medium text-sage"
              >
                {getInitials(userName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink">
                  {userName}
                </p>
                <p className="truncate text-xs text-ink-muted">{userEmail}</p>
              </div>
            </Link>

            <div className="flex shrink-0 items-center gap-0.5">
              <Link
                href="/workspace/settings"
                aria-label="Pengaturan profil"
                title="Pengaturan"
                className="inline-flex size-10 items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-oat hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              >
                <Settings aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                aria-label="Keluar dari akun"
                title="Keluar"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors duration-150 hover:bg-oat hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:opacity-50"
              >
                <LogOut aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Liquid Glass Top Bar */}
      <header className="liquid-glass sticky top-0 z-30 border-x-0 border-t-0 lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <Link
            href="/workspace"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <SerevaLogo />
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/workspace/focus?mode=overwhelmed"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-terracotta/25 bg-terracotta-tint px-3 text-xs font-medium text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
            >
              <HeartPulse aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
              <span>Kewalahan</span>
            </Link>
            <Link
              href="/workspace/settings"
              aria-label="Pengaturan profil"
              title="Pengaturan profil"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-linen bg-surface text-ink-soft transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
            >
              <Settings aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Keluar dari akun"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg border border-linen bg-surface text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage disabled:opacity-50"
            >
              <LogOut aria-hidden="true" className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content — smooth route transition + safe bottom padding for mobile floating tab bar */}
      <main
        id="main-content"
        className={`w-full flex-1 ${
          isCalendarRoute
            ? "overflow-x-hidden px-0 pt-0 pb-24 lg:h-dvh lg:overflow-hidden lg:p-0"
            : "mx-auto max-w-[1440px] px-5 pt-6 pb-24 sm:px-8 sm:pt-8 lg:pb-8"
        }`}
      >
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: APPLE_EASE }}
          className={isCalendarRoute ? "h-full" : undefined}
        >
          {children}
        </motion.div>
      </main>

      {/* Apple HIG Mobile Floating Liquid Glass Tab Bar (44px min touch targets) */}
      <nav
        aria-label="Navigasi seluler"
        className="liquid-glass fixed bottom-3 left-1/2 z-30 flex w-[min(92vw,380px)] -translate-x-1/2 items-center justify-around gap-1 rounded-[22px] p-1.5 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.matchExact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[16px] px-2 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                active ? "text-sage" : "text-ink-soft"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="mobile-tab-active"
                  transition={APPLE_SPRING}
                  className="absolute inset-0 rounded-[16px] bg-sage-tint/85"
                />
              ) : null}
              <Icon
                aria-hidden="true"
                className="relative z-10 size-4"
                strokeWidth={active ? 1.85 : 1.5}
              />
              <span className="relative z-10 leading-none">{item.mobileLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
