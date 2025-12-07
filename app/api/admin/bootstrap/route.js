import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function GET() {
  try {
    const email = "admin@gmail.com";
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      const password = "12345678";
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          name: "Administrator",
          email,
          passwordHash,
          position: "admin",
          newpassword: false,
          active: true,
        },
      });
      // Store plaintext for admin reference
      try {
        await prisma.adminPassword.upsert({
          where: { userId: user.id },
          create: { userId: user.id, password },
          update: { password },
        });
      } catch {}
      return NextResponse.json({ ok: true, created: true });
    }
    return NextResponse.json({ ok: true, created: false });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
