import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Masuk — Sereva",
  description: "Masuk ke ruang kerja tenang Sereva.",
};

async function LoginPageContent() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/workspace");
  }

  return (
    <AuthShell
      title="Selamat datang kembali"
      description="Masuk untuk melanjutkan ritme fokus dan catatan energimu."
      footerPrompt="Belum punya akun?"
      footerLinkLabel="Buat akun gratis"
      footerLinkHref="/register"
    >
      <LoginForm />
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <AuthShell
          title="Selamat datang kembali"
          description="Masuk untuk melanjutkan ritme fokus dan catatan energimu."
          footerPrompt="Belum punya akun?"
          footerLinkLabel="Buat akun gratis"
          footerLinkHref="/register"
        >
          <p role="status" className="text-sm text-ink-soft">
            Memeriksa sesi…
          </p>
        </AuthShell>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
