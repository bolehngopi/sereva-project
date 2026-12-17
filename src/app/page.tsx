import { Suspense } from "react";
import { redirect } from "next/navigation";
import { InteractiveLanding } from "@/components/landing/interactive-landing";
import { getServerSession } from "@/lib/session";

async function HomeWithSession() {
  const session = await getServerSession();
  if (session?.user) {
    redirect("/workspace");
  }

  return (
    <InteractiveLanding
      isLoggedIn={false}
    />
  );
}

export default function Home() {
  return (
    <div id="top">
      <Suspense fallback={<InteractiveLanding isLoggedIn={false} />}>
        <HomeWithSession />
      </Suspense>
    </div>
  );
}
