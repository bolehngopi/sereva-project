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
    <div className="botanical-backdrop flex flex-1 flex-col items-center justify-center px-4 py-12 text-ink sm:px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Link
            href="/"
            className="rounded-2xl p-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            <SerevaLogo />
          </Link>
          <h1 className="mt-6 font-serif text-3xl font-semibold tracking-tight text-ink">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            {description}
          </p>
        </div>

        <main className="calm-card rounded-[28px] p-6 sm:p-8">{children}</main>

        <p className="mt-7 text-center text-sm text-ink-soft">
          {footerPrompt}{" "}
          <Link
            href={footerLinkHref}
            className="font-semibold text-sage-deep underline decoration-sage/40 underline-offset-4 transition-colors hover:decoration-sage-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
          >
            {footerLinkLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
