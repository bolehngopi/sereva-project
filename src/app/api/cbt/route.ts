import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateCognitiveReframing,
  type StressCategoryValue,
} from "@/lib/cbt-engine";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

const createCbtSchema = z.object({
  triggerCategory: z.enum([
    "DEADLINE_PRESSURE",
    "PERFECTIONISM",
    "INFORMATION_OVERLOAD",
    "FATIGUE",
    "IMPOSTOR_SYNDROME",
    "UNCLEAR_DIRECTION",
  ]),
  complaint: z
    .string()
    .trim()
    .min(6, "Tuliskan minimal satu kalimat singkat tentang hal yang sedang membebanimu.")
    .max(600),
});

export async function GET() {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const reflections = await prisma.cbtReflection.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return NextResponse.json({ reflections });
}

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = createCbtSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reflection input." },
      { status: 400 },
    );
  }

  const result = await generateCognitiveReframing({
    triggerCategory: parsed.data.triggerCategory as StressCategoryValue,
    complaint: parsed.data.complaint,
  });

  const saved = await prisma.cbtReflection.create({
    data: {
      userId: session.user.id,
      triggerCategory: parsed.data.triggerCategory,
      complaint: parsed.data.complaint,
      thoughtPattern: result.thoughtPattern,
      reframing: result.reframing,
      microActionTitle: result.microActionTitle,
      source: result.source,
      addedToPlanner: false,
    },
  });

  return NextResponse.json(
    {
      reflection: saved,
      compassionateNote: result.compassionateNote,
      estimatedMinutes: result.estimatedMinutes,
    },
    { status: 201 },
  );
}
