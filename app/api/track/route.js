import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all track records
export async function GET() {
  try {
    const tracks = await prisma.track.findMany({
      orderBy: { date: "desc" },
    });
    return NextResponse.json(tracks);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST create a track record (called in handWeekPlanSubmit)
export async function POST(req) {
  try {
    const forwarded = req.headers.get("x-forwarded-for");
    const realIp =
      forwarded?.split(",")[0] ||
      req.headers.get("x-real-ip") ||
      req.ip ||
      "unknown";

    const { name, email, task } = await req.json();
    const created = await prisma.track.create({
      data: { name, email, task, ip: realIp },
    });
    return NextResponse.json(created);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE a track record
export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id)
      return NextResponse.json({ error: "ID required" }, { status: 400 });

    await prisma.track.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
