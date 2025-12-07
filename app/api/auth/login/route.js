export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signJwt } from "@/lib/auth";

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = await signJwt({ sub: user.id, email: user.email, position: user.position });

    const res = NextResponse.json({ 
      ok: true, 
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        position: user.position,
        active: user.active,
        newpassword: user.newpassword
      }
    });
    
    // Set cookie for middleware protection
    res.cookies.set("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    
    return res;
  } catch (err) {
    console.error("Login error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


