import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const quarter = searchParams.get('quarter');
    const directorate = searchParams.get('directorate');

    let whereClause = {};
    
    if (quarter && quarter !== 'all') {
      whereClause[quarter] = { not: null };
    }
    
    if (directorate) {
      whereClause.who = directorate;
    }

    const reports = await prisma.report.findMany({
      where: whereClause,
      include: {
        goal: true,
        subtask: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    
    const report = await prisma.report.create({
      data: {
        goalId: parseInt(body.goalId),
        subtaskId: body.subtaskId ? parseInt(body.subtaskId) : null,
        strategicGoal: body.strategicGoal,
        goalWeight: body.goalWeight !== null && body.goalWeight !== "" ? parseFloat(body.goalWeight) : null,
        subTaskGoal: body.subTaskGoal || "",
        subWeight: body.subWeight !== null && body.subWeight !== "" ? parseFloat(body.subWeight) : null,
        goalthis: body.goalthis !== null && body.goalthis !== "" ? parseFloat(body.goalthis) : null,
        resultThis: body.resultThis !== null && body.resultThis !== "" ? parseFloat(body.resultThis) : null,
        q1: body.q1 !== null && body.q1 !== "" ? parseFloat(body.q1) : null,
        q2: body.q2 !== null && body.q2 !== "" ? parseFloat(body.q2) : null,
        q3: body.q3 !== null && body.q3 !== "" ? parseFloat(body.q3) : null,
        q4: body.q4 !== null && body.q4 !== "" ? parseFloat(body.q4) : null,
        who: body.who || "",
      },
      include: {
        goal: true,
        subtask: true,
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error("Error creating report:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
