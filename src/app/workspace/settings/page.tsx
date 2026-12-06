import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { EditProfileForm } from "@/components/workspace/edit-profile-form";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Pengaturan Profil | Sereva",
};

function SettingsFallback() {
  return (
    <div className="mx-auto max-w-3xl" aria-busy="true">
      <div className="mb-6">
        <div className="h-3 w-20 animate-pulse rounded-full bg-oat" />
        <div className="mt-3 h-9 w-36 animate-pulse rounded-xl bg-oat" />
      </div>
      <div className="calm-card h-107.5 animate-pulse bg-oat/45" />
    </div>
  );
}

async function SettingsContent() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <EditProfileForm
      initialName={session.user.name}
      initialEmail={session.user.email}
    />
  );
}

export default function SettingsPage(): ReactNode {
  return (
    <Suspense fallback={<SettingsFallback />}>
      <SettingsContent />
    </Suspense>
  );
}
