import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk — Sereva",
  description: "Masuk ke ruang kerja tenang Sereva.",
};

export default function LoginPage() {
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
