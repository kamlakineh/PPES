import { NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request) {
  try {
    const authz = request.headers.get("authorization") || request.headers.get("Authorization");
    const bearer = authz && authz.startsWith("Bearer ") ? authz.slice(7) : null;
    const cookieToken = request.cookies.get("auth")?.value;
    const token = bearer || cookieToken;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyJwt(token);
    if (!payload?.sub) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        imageUrl: true,
        position: true,
        directorate: true,
        team: true,
      },
    });

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json(user);
  } catch (e) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}




