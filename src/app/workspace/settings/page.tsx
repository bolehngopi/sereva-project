import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { EditProfileForm } from "@/components/workspace/edit-profile-form";
import { getServerSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Pengaturan Profil — Sereva",
};

export default async function SettingsPage() {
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
