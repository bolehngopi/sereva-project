"use client";

import {
  Activity,
  Brain,
  HeartPulse,
  LayoutList,
  LogOut,
  Timer,
} from "lucide-react";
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
  { href: "/workspace", label: "Perencana", icon: LayoutList, matchExact: true },
  {
    href: "/workspace/focus",
    label: "Fokus Mendalam",
    icon: Timer,
    matchExact: false,
  },
  {
    href: "/workspace/reframe",
    label: "Refleksi CBT",
    icon: Brain,
    matchExact: false,
  },
  {
    href: "/workspace/analytics",
    label: "Analitik",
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
    <div className="botanical-backdrop flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-linen bg-canvas/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            href="/workspace"
            className="rounded-2xl transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <SerevaLogo />
          </Link>

          <nav
            aria-label="Navigasi ruang kerja"
            className="hidden items-center gap-1 rounded-2xl border border-linen bg-surface/90 p-1.5 shadow-[0_2px_10px_-4px_rgba(31,45,39,0.06)] md:flex"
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
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-sage text-white shadow-[0_4px_12px_-4px_rgba(76,112,92,0.55)]"
                      : "text-ink-soft hover:bg-oat/80 hover:text-ink"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/workspace/focus?mode=overwhelmed"
              className="inline-flex items-center gap-1.5 rounded-xl border border-terracotta/25 bg-terracotta-tint px-3.5 py-2 text-xs font-semibold text-terracotta transition-colors hover:bg-[#f2ded7] sm:text-sm"
            >
              <HeartPulse className="size-4 shrink-0" />
              <span className="hidden sm:inline">Lagi Kewalahan</span>
              <span className="sm:hidden">Jeda</span>
            </Link>

            <div className="hidden text-right lg:block">
              <p className="text-xs font-semibold text-ink">{userName}</p>
              <p className="text-[11px] text-ink-muted">{userEmail}</p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title="Keluar akun"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border border-linen bg-surface text-ink-soft transition-colors hover:bg-oat hover:text-ink disabled:opacity-50"
            >
              <LogOut className="size-4" />
              <span className="sr-only">Keluar</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi seluler"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-linen px-3 py-2.5 md:hidden"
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
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-sage text-white"
                    : "bg-surface text-ink-soft hover:bg-oat"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
