import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, startDate, endDate, tasks } = body;

    // Filter out empty tasks
    const validTasks = (tasks || []).filter(task => 
      task.weekendTask && task.weekendTask.trim() !== ""
    );

    const weekReport = await prisma.weekReport.create({
      data: {
        userId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        tasks: {
          create: validTasks.map((task) => ({
            weekendTask: task.weekendTask,
            progress: task.progress && !isNaN(parseFloat(task.progress)) ? parseFloat(task.progress) : null,
            notCompleteTask: task.notCompleteTask && !isNaN(parseFloat(task.notCompleteTask)) ? parseFloat(task.notCompleteTask) : null,
            whyNotComplete: task.whyNotComplete || "",
            respond: task.respond || "",
          })),
        },
      },
      include: {
        tasks: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            directorate:true,
            position:true
          }
        }
      },
    });
    try {
      const { origin } = new URL(req.url);
      await fetch(`${origin}/api/socketio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'week-report:created', payload: weekReport }),
      });
    } catch (_) {}

    return NextResponse.json(weekReport, { status: 201 });
  } catch (error) {
    console.error("Error creating week report:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const whereClause = userId ? { userId } : {};

    const weekReports = await prisma.weekReport.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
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
        tasks: {
          select: {
            id: true,
            weekendTask: true,
            progress: true,
          }
        }
      },
    });

    return NextResponse.json(weekReports);
  } catch (error) {
    console.error("Error fetching week reports:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
