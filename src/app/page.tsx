import { Suspense } from "react";
import { InteractiveLanding } from "@/components/landing/interactive-landing";
import { getServerSession } from "@/lib/session";

async function HomeWithSession() {
  const session = await getServerSession();
  const firstName = session?.user?.name?.split(" ")[0];

  return (
    <InteractiveLanding
      isLoggedIn={Boolean(session?.user)}
      userFirstName={firstName}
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
