"use client";

import { Activity, Brain, CalendarDays, HeartPulse, LayoutList, LogOut, Settings, Timer } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { SerevaLogo } from "@/components/brand/sereva-logo";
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
    mobileLabel: "Rencana",
    icon: LayoutList,
    matchExact: true,
  },
  {
    href: "/workspace/focus",
    label: "Fokus",
    mobileLabel: "Fokus",
    icon: Timer,
    matchExact: false,
  },
  {
    href: "/workspace/calendar",
    label: "Kalender",
    mobileLabel: "Kalender",
    icon: CalendarDays,
    matchExact: false,
  },
  {
    href: "/workspace/reframe",
    label: "Refleksi",
    mobileLabel: "Refleksi",
    icon: Brain,
    matchExact: false,
  },
  {
    href: "/workspace/analytics",
    label: "Analitik",
    mobileLabel: "Tren",
    icon: Activity,
    matchExact: false,
  },
] as const;

export function WorkspaceShell({
  userName,
  userEmail,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const isCalendarPage = pathname === "/workspace/calendar";
  const userInitial = userName.trim().slice(0, 1).toUpperCase() || "S";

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

  function isActive(
    href: (typeof NAV_ITEMS)[number]["href"],
    matchExact: boolean,
  ) {
    return matchExact ? pathname === href : pathname.startsWith(href);
  }

  const signOutButton = (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      title="Keluar akun"
      aria-label="Keluar akun"
      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-oat hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
    >
      <LogOut aria-hidden="true" className="size-4" />
    </button>
  );

  const pauseLink = (
    <Link
      href="/workspace/focus?mode=overwhelmed"
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-sage/20 bg-sage-tint/70 px-3 text-sm font-medium text-sage-deep transition-colors hover:bg-sage-tint"
    >
      <HeartPulse aria-hidden="true" className="size-4 shrink-0" />
      <span>Butuh jeda?</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-canvas md:flex">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-linen bg-surface/70 px-4 py-5 md:sticky md:top-0 md:flex md:h-dvh md:self-start md:overflow-y-auto lg:w-64">
        <Link href="/workspace" aria-label="Sereva" className="w-fit rounded-md">
          <SerevaLogo />
        </Link>

        <nav aria-label="Navigasi ruang kerja" className="mt-9 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.matchExact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-10 items-center gap-3 rounded-r-md border-l-2 px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                  active
                    ? "border-sage bg-sage-tint/70 text-sage-deep"
                    : "border-transparent text-ink-soft hover:bg-oat/60 hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className="size-[18px]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4 border-t border-linen pt-5">
          {pauseLink}
          <Link
            href="/workspace/settings"
            aria-current={pathname === "/workspace/settings" ? "page" : undefined}
            className={`flex min-h-10 items-center gap-3 rounded-r-md border-l-2 px-3 text-sm font-medium transition-colors ${
              pathname === "/workspace/settings"
                ? "border-sage bg-sage-tint/70 text-sage-deep"
                : "border-transparent text-ink-soft hover:bg-oat/60 hover:text-ink"
            }`}
          >
            <Settings aria-hidden="true" className="size-[18px]" />
            <span>Pengaturan</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/workspace/settings"
              aria-label="Buka pengaturan profil"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-oat text-xs font-semibold text-ink-soft transition-colors hover:bg-sage-tint"
            >
              {userInitial}
            </Link>
            <div className="min-w-0 flex-1" title={userEmail}>
              <p className="truncate text-sm font-medium text-ink">
                {userName}
              </p>
            </div>
            {signOutButton}
          </div>
        </div>
      </aside>

      <div
        className={`min-w-0 flex-1 ${
          isCalendarPage ? "lg:h-dvh lg:min-h-0" : ""
        }`}
      >
        <header className="sticky top-0 z-30 border-b border-linen bg-canvas/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="mx-auto flex max-w-3xl items-center justify-between">
            <Link href="/workspace" aria-label="Sereva" className="rounded-md">
              <SerevaLogo />
            </Link>
            <div className="flex items-center gap-1">
              <Link
                href="/workspace/settings"
                aria-label="Pengaturan"
                title="Pengaturan"
                className="inline-flex size-9 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-oat hover:text-ink"
              >
                <Settings aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/workspace/focus?mode=overwhelmed"
                aria-label="Buka panduan jeda"
                title="Buka panduan jeda"
                className="inline-flex size-9 items-center justify-center rounded-md text-sage-deep transition-colors hover:bg-sage-tint"
              >
                <HeartPulse aria-hidden="true" className="size-4" />
              </Link>
              {signOutButton}
            </div>
          </div>
        </header>

        <main
          className={
            isCalendarPage
              ? "w-full px-3 py-4 pb-24 sm:px-5 sm:py-5 lg:h-dvh lg:overflow-hidden lg:px-6 lg:py-5 lg:pb-5"
              : "mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-24 md:pb-8"
          }
        >
          {children}
        </main>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-linen bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.matchExact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage ${
                  active
                    ? "border-sage text-sage-deep"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className="size-[18px]" />
                <span>{item.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
