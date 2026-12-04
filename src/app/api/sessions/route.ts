import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

const createSessionSchema = z.object({
  taskId: z.string().min(1).nullable().optional(),
  type: z.enum(["FOCUS", "BREAK", "SOMATIC_RESET"]).default("FOCUS"),
  plannedMinutes: z.number().int().min(1).max(180),
  actualSeconds: z.number().int().min(1).max(180 * 60),
  ambientSound: z.string().max(40).nullable().optional(),
  interruptedByOverwhelm: z.boolean().optional().default(false),
  markTaskCompleted: z.boolean().optional().default(false),
});

export async function GET() {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const sessions = await prisma.focusSession.findMany({
    where: {
      userId: session.user.id,
      completedAt: { gte: sevenDaysAgo },
    },
    include: {
      task: {
        select: { id: true, title: true, cognitiveLoad: true },
      },
    },
    orderBy: { completedAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid focus session payload." },
      { status: 400 },
    );
  }

  let validTaskId: string | null = null;
  if (parsed.data.taskId) {
    const ownedTask = await prisma.task.findFirst({
      where: { id: parsed.data.taskId, userId: session.user.id },
      select: { id: true },
    });
    if (ownedTask) {
      validTaskId = ownedTask.id;
    }
  }

  const completedAt = new Date();
  const startedAt = new Date(
    completedAt.getTime() - parsed.data.actualSeconds * 1000,
  );

  const created = await prisma.focusSession.create({
    data: {
      userId: session.user.id,
      taskId: validTaskId,
      type: parsed.data.type,
      plannedMinutes: parsed.data.plannedMinutes,
      actualSeconds: parsed.data.actualSeconds,
      ambientSound: parsed.data.ambientSound || "none",
      interruptedByOverwhelm: parsed.data.interruptedByOverwhelm,
      startedAt,
      completedAt,
    },
  });

  if (parsed.data.markTaskCompleted && validTaskId) {
    await prisma.task.update({
      where: { id: validTaskId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });
  }

  return NextResponse.json({ session: created }, { status: 201 });
}
