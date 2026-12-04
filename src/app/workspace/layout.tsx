import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { WorkspaceShell } from "@/components/workspace/workspace-shell";
import { getServerSession } from "@/lib/session";

async function AuthenticatedWorkspace({ children }: { children: ReactNode }) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <WorkspaceShell
      userName={session.user.name}
      userEmail={session.user.email}
    >
      {children}
    </WorkspaceShell>
  );
}

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="botanical-backdrop flex min-h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="size-10 animate-pulse rounded-2xl border border-linen bg-sage-tint" />
            <p className="text-sm font-medium text-ink-soft">
              Menyiapkan ruang kerja tenangmu…
            </p>
          </div>
        </div>
      }
    >
      <AuthenticatedWorkspace>{children}</AuthenticatedWorkspace>
    </Suspense>
  );
}
