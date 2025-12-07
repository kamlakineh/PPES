import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, startDate, endDate, tasks } = body;

    const weekPlan = await prisma.weekPlan.create({
      data: {
        userId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        tasks: {
          create: (tasks || []).map((task) => ({
            task: task.tasks,
            monday: !!task.date.Mon,
            tuesday: !!task.date.Tus,
            wednesday: !!task.date.Wen,
            thursday: !!task.date.Thr,
            friday: !!task.date.Fri,
          })),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            directorate:true,
            position:true
          }
        },
        tasks: true,
      },
    });

    try {
      const { origin } = new URL(req.url);
      await fetch(`${origin}/api/socketio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'week-plan:created', payload: weekPlan }),
      });
    } catch (_) {}

    return NextResponse.json(weekPlan, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const whereClause = userId ? { userId } : {};

    const weekPlans = await prisma.weekPlan.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            directorate: true,
            position:true
          }
        },
        tasks: true,
      },
    });

    return NextResponse.json(weekPlans);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
