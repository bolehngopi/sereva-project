import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar — Sereva",
  description: "Buat akun baru di ruang kerja kesejahteraan digital Sereva.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Mulai ruang kerja tenangmu"
      description="Buat akun gratis untuk mengatur energi, fokus, dan jeda pemulihan."
      footerPrompt="Sudah punya akun?"
      footerLinkLabel="Masuk di sini"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthShell>
  );
}
