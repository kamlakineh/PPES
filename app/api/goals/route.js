import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json(); // body is an array of goals

    // Validate input
    if (!Array.isArray(body) || body.length === 0) {
      return NextResponse.json({ error: "Goals array is required" }, { status: 400 });
    }

    const newGoals = await prisma.$transaction(
      body.map((goal) => {
        // Validate goal structure
        if (!goal.strategicGoal || !Array.isArray(goal.subtasks)) {
          throw new Error("Invalid goal structure");
        }

        return prisma.goal.create({
          data: {
            strategicGoal: goal.strategicGoal,
            weight: goal.weight !== null && goal.weight !== "" ? parseFloat(goal.weight) : null,
            subtasks: {
              create: goal.subtasks.map((sub) => ({
                subTaskGoal: sub.subTaskGoal || "",
                subWeight: sub.subWeight !== null && sub.subWeight !== "" ? parseFloat(sub.subWeight) : null,
                resultpast: sub.resultpast !== null && sub.resultpast !== "" ? parseFloat(sub.resultpast) : null,
                goalthis: sub.goalthis !== null && sub.goalthis !== "" ? parseFloat(sub.goalthis) : null,
                q1: sub.q1 !== null && sub.q1 !== "" ? parseFloat(sub.q1) : null,
                q2: sub.q2 !== null && sub.q2 !== "" ? parseFloat(sub.q2) : null,
                q3: sub.q3 !== null && sub.q3 !== "" ? parseFloat(sub.q3) : null,
                q4: sub.q4 !== null && sub.q4 !== "" ? parseFloat(sub.q4) : null,
                who: sub.who || "",
              })),
            },
          },
          include: { subtasks: true },
        });
      })
    );

    return NextResponse.json(newGoals, { status: 201 });
  } catch (error) {
    console.error("Error creating goals:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const goals = await prisma.goal.findMany({
      include: { subtasks: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(goals);
  } catch (error) {
    console.error("Error fetching goals:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
