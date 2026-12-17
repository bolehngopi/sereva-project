import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Daftar — Sereva",
  description: "Buat akun baru di ruang kerja kesejahteraan digital Sereva.",
};

export default async function RegisterPage() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/workspace");
  }

  return (
    <AuthShell
      title="Buat akun Sereva"
      description="Buat akun gratis untuk mengatur energi, fokus, dan jeda pemulihan."
      footerPrompt="Sudah punya akun?"
      footerLinkLabel="Masuk di sini"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthShell>
  );
}
