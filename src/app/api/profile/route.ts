import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/session";

export async function PATCH(request: Request) {
  const { session, response } = await requireApiSession();
  if (!session) {
    return response;
  }

  try {
    const body = (await request.json()) as { name?: unknown; email?: unknown };
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap minimal terdiri dari 2 karakter." },
        { status: 400 },
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Masukkan alamat email yang valid." },
        { status: 400 },
      );
    }

    const duplicate = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (duplicate && duplicate.id !== session.user.id) {
      return NextResponse.json(
        { error: "Alamat email sudah digunakan oleh akun lain." },
        { status: 409 },
      );
    }

    const [updated] = await prisma.$transaction([
      prisma.user.update({
        where: { id: session.user.id },
        data: { name, email },
        select: { name: true, email: true },
      }),
      prisma.account.updateMany({
        where: {
          userId: session.user.id,
          providerId: "credential",
        },
        data: { accountId: email },
      }),
    ]);

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "Profil belum bisa diperbarui. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
