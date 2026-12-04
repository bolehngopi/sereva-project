import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnergyProfile } from "@/lib/planner-engine";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

const createEnergySchema = z.object({
  level: z.number().int().min(1).max(5),
  note: z.string().trim().max(240).optional(),
});

export async function GET() {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const checkIns = await prisma.energyCheckIn.findMany({
    where: { userId: session.user.id },
    orderBy: { recordedAt: "desc" },
    take: 14,
  });

  const latest = checkIns[0] ?? null;
  const currentLevel = latest?.level ?? 3;

  return NextResponse.json({
    latest,
    currentLevel,
    profile: getEnergyProfile(currentLevel),
    history: checkIns,
  });
}

export async function POST(request: Request) {
  const { session, response } = await requireApiSession();
  if (response) return response;

  const body = await request.json().catch(() => null);
  const parsed = createEnergySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Energy level must be an integer between 1 and 5." },
      { status: 400 },
    );
  }

  const checkIn = await prisma.energyCheckIn.create({
    data: {
      userId: session.user.id,
      level: parsed.data.level,
      note: parsed.data.note || null,
    },
  });

  return NextResponse.json(
    {
      checkIn,
      profile: getEnergyProfile(checkIn.level),
    },
    { status: 201 },
  );
}
