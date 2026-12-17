import Link from "next/link";
import type { ReactNode } from "react";
import { SerevaLogo } from "@/components/brand/sereva-logo";

interface AuthShellProps {
  title: string;
  description: string;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkHref: "/login" | "/register";
  children: ReactNode;
}

export function AuthShell({
  title,
  description,
  footerPrompt,
  footerLinkLabel,
  footerLinkHref,
  children,
}: AuthShellProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-canvas px-6 py-12 text-ink">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-start">
          <Link
            href="/"
            className="rounded-lg transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <SerevaLogo />
          </Link>
          <h1 className="mt-6 text-[28px] leading-[1.15] font-medium tracking-[-0.02em] text-ink">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {description}
          </p>
        </div>

        <main className="calm-card rounded-2xl p-6">{children}</main>

        <p className="mt-6 text-center text-sm text-ink-soft">
          {footerPrompt}{" "}
          <Link
            href={footerLinkHref}
            className="font-medium text-sage underline decoration-sage/40 underline-offset-4 transition-colors duration-150 hover:decoration-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
