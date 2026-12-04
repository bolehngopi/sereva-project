import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

/**
 * POST /api/cbt/[id]/promote
 * 1-click promote a CBT reframing micro-action directly into the Energy-Based Task Planner (SER-1).
 */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const { id } = await context.params;

  const reflection = await prisma.cbtReflection.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!reflection) {
    return NextResponse.json(
      { error: "Reflection record not found." },
      { status: 404 },
    );
  }

  if (reflection.addedToPlanner) {
    return NextResponse.json({
      alreadyAdded: true,
      reflection,
    });
  }

  const [task, updatedReflection] = await prisma.$transaction([
    prisma.task.create({
      data: {
        userId: session.user.id,
        title: reflection.microActionTitle,
        notes: `Aksi mikro CBT dari refleksi "${reflection.thoughtPattern}".`,
        cognitiveLoad: "LOW",
        estimatedMinutes: 10,
        status: "TODO",
        isMicroAction: true,
      },
    }),
    prisma.cbtReflection.update({
      where: { id: reflection.id },
      data: { addedToPlanner: true },
    }),
  ]);

  return NextResponse.json(
    {
      task,
      reflection: updatedReflection,
    },
    { status: 201 },
  );
}
