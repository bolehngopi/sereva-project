import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  cognitiveLoad: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  estimatedMinutes: z.number().int().min(5).max(180).optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const existing = await prisma.task.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  const nextStatus = parsed.data.status ?? existing.status;
  const completedAt =
    nextStatus === "COMPLETED"
      ? existing.completedAt ?? new Date()
      : null;

  const updated = await prisma.task.update({
    where: { id: existing.id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      ...(parsed.data.dueDate !== undefined
        ? {
            dueDate: parsed.data.dueDate
              ? new Date(`${parsed.data.dueDate}T00:00:00.000Z`)
              : null,
          }
        : {}),
      ...(parsed.data.cognitiveLoad !== undefined
        ? { cognitiveLoad: parsed.data.cognitiveLoad }
        : {}),
      ...(parsed.data.estimatedMinutes !== undefined
        ? { estimatedMinutes: parsed.data.estimatedMinutes }
        : {}),
      status: nextStatus,
      completedAt,
    },
  });

  return NextResponse.json({ task: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const { id } = await context.params;
  const deleted = await prisma.task.deleteMany({
    where: { id, userId: session.user.id },
  });

  if (deleted.count === 0) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
