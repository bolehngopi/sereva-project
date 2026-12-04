import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export type ServerSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

/**
 * Safely resolves the active Better Auth session on the server.
 */
export async function getServerSession(): Promise<ServerSession | null> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session ?? null;
  } catch {
    return null;
  }
}

/**
 * Helper for API Route Handlers requiring an authenticated user.
 */
export async function requireApiSession(): Promise<
  { session: ServerSession; response: null } | { session: null; response: NextResponse }
> {
  const session = await getServerSession();
  if (!session?.user) {
    return {
      session: null,
      response: NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk melanjutkan." },
        { status: 401 },
      ),
    };
  }
  return { session, response: null };
}
