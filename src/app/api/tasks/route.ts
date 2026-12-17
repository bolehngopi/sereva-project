import { NextResponse } from "next/server";
import { z } from "zod";
import { buildAdaptivePlan, type PlannerTaskItem } from "@/lib/planner-engine";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

const createTaskSchema = z.object({
  title: z.string().trim().min(2, "Judul tugas minimal 2 karakter.").max(160),
  notes: z.string().trim().max(500).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  cognitiveLoad: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  estimatedMinutes: z.number().int().min(5).max(180).default(25),
  isMicroAction: z.boolean().optional().default(false),
});

export async function GET() {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const [tasks, latestEnergy] = await Promise.all([
    prisma.task.findMany({
      where: { userId: session.user.id },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    prisma.energyCheckIn.findFirst({
      where: { userId: session.user.id },
      orderBy: { recordedAt: "desc" },
    }),
  ]);

  const serializedTasks: PlannerTaskItem[] = tasks.map((t) => ({
    id: t.id,
    title: t.title,
    notes: t.notes,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    cognitiveLoad: t.cognitiveLoad,
    estimatedMinutes: t.estimatedMinutes,
    status: t.status,
    isMicroAction: t.isMicroAction,
    completedAt: t.completedAt ? t.completedAt.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
  }));

  const currentEnergy = latestEnergy?.level ?? 3;
  const plan = buildAdaptivePlan(serializedTasks, currentEnergy);

  return NextResponse.json({
    tasks: serializedTasks,
    currentEnergy,
    latestEnergyCheckIn: latestEnergy,
    plan,
  });
}

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid task input." },
      { status: 400 },
    );
  }

  const task = await prisma.task.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title,
      notes: parsed.data.notes || null,
      dueDate: parsed.data.dueDate
        ? new Date(`${parsed.data.dueDate}T00:00:00.000Z`)
        : null,
      cognitiveLoad: parsed.data.cognitiveLoad,
      estimatedMinutes: parsed.data.estimatedMinutes,
      isMicroAction: parsed.data.isMicroAction,
    },
  });

  return NextResponse.json({ task }, { status: 201 });
}
