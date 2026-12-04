import { NextResponse } from "next/server";
import { computeBurnoutAnalytics } from "@/lib/analytics-engine";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

export async function GET() {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [energyCheckIns, focusSessions, reflections, tasks] = await Promise.all([
    prisma.energyCheckIn.findMany({
      where: { userId: session.user.id, recordedAt: { gte: sevenDaysAgo } },
      orderBy: { recordedAt: "asc" },
    }),
    prisma.focusSession.findMany({
      where: { userId: session.user.id, completedAt: { gte: sevenDaysAgo } },
      orderBy: { completedAt: "asc" },
    }),
    prisma.cbtReflection.findMany({
      where: { userId: session.user.id, createdAt: { gte: sevenDaysAgo } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.findMany({
      where: { userId: session.user.id },
      select: { status: true, cognitiveLoad: true, completedAt: true },
    }),
  ]);

  const analytics = computeBurnoutAnalytics({
    energyCheckIns,
    focusSessions,
    reflections,
    tasks,
  });

  return NextResponse.json({ analytics });
}
