import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { DEMO_ACCOUNT, seedDemoDataForUser } from "@/lib/demo-seed";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

/**
 * POST /api/demo
 * One-click judge/visitor Demo Mode: ensures the public demo account exists
 * with rich 7-day sample data and signs the browser session in via Better Auth.
 */
export async function POST() {
  try {
    const reqHeaders = await headers();
    let demoUser = await prisma.user.findUnique({
      where: { email: DEMO_ACCOUNT.email },
    });

    if (!demoUser) {
      await auth.api.signUpEmail({
        body: {
          name: DEMO_ACCOUNT.name,
          email: DEMO_ACCOUNT.email,
          password: DEMO_ACCOUNT.password,
        },
        headers: reqHeaders,
      });

      demoUser = await prisma.user.findUnique({
        where: { email: DEMO_ACCOUNT.email },
      });
    }

    if (demoUser) {
      if (demoUser.name !== DEMO_ACCOUNT.name) {
        await prisma.user.update({
          where: { id: demoUser.id },
          data: { name: DEMO_ACCOUNT.name },
        });
      }
      await seedDemoDataForUser(demoUser.id, { reset: false });
    }

    const signInResponse = await auth.api.signInEmail({
      body: {
        email: DEMO_ACCOUNT.email,
        password: DEMO_ACCOUNT.password,
        rememberMe: true,
      },
      headers: reqHeaders,
      asResponse: true,
    });

    const response = NextResponse.json(
      {
        ok: true,
        demoEmail: DEMO_ACCOUNT.email,
      },
      { status: signInResponse.status },
    );

    const setCookies =
      typeof signInResponse.headers.getSetCookie === "function"
        ? signInResponse.headers.getSetCookie()
        : [signInResponse.headers.get("set-cookie")].filter(Boolean);

    for (const cookie of setCookies) {
      if (cookie) {
        response.headers.append("set-cookie", cookie);
      }
    }

    return response;
  } catch (error) {
    console.error("Demo sign-in error:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { error: "Unable to launch demo workspace right now. Please try again." },
      { status: 500 },
    );
  }
}

const seedBodySchema = z.object({
  reset: z.boolean().optional().default(true),
});

/**
 * PUT /api/demo
 * Loads or resets 7 days of sample data for the currently signed-in user.
 */
export async function PUT(request: Request) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = seedBodySchema.safeParse(body);
    const reset = parsed.success ? parsed.data.reset : true;

    await seedDemoDataForUser(session.user.id, { reset });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not seed sample data right now." },
      { status: 500 },
    );
  }
}
