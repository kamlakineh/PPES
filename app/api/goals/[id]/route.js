import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req, { params }) {
  try {
    const body = await req.json();
    const goalId = Number(params.id);

    // Validate goal ID
    if (isNaN(goalId)) {
      return NextResponse.json({ error: "Invalid goal ID" }, { status: 400 });
    }

    // Validate body structure
    if (!body.strategicGoal || !Array.isArray(body.subtasks)) {
      return NextResponse.json({ error: "Invalid goal structure" }, { status: 400 });
    }

    // Check if goal exists
    const existingGoal = await prisma.goal.findUnique({
      where: { id: goalId },
    });

    if (!existingGoal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    // Delete existing subtasks
    await prisma.subtask.deleteMany({
      where: { goalId: goalId },
    });

    // Update goal and create new subtasks
    const updated = await prisma.goal.update({
      where: { id: goalId },
      data: {
        strategicGoal: body.strategicGoal,
        weight: body.weight !== null && body.weight !== "" ? parseFloat(body.weight) : null,
        subtasks: {
          create: body.subtasks.map((s) => ({
            subTaskGoal: s.subTaskGoal || "",
            subWeight: s.subWeight !== null && s.subWeight !== "" ? parseFloat(s.subWeight) : null,
            resultpast: s.resultpast !== null && s.resultpast !== "" ? parseFloat(s.resultpast) : null,
            goalthis: s.goalthis !== null && s.goalthis !== "" ? parseFloat(s.goalthis) : null,
            q1: s.q1 !== null && s.q1 !== "" ? parseFloat(s.q1) : null,
            q2: s.q2 !== null && s.q2 !== "" ? parseFloat(s.q2) : null,
            q3: s.q3 !== null && s.q3 !== "" ? parseFloat(s.q3) : null,
            q4: s.q4 !== null && s.q4 !== "" ? parseFloat(s.q4) : null,
            who: s.who || "",
          })),
        },
      },
      include: { subtasks: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating goal:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const goalId = Number(params.id);

    // Validate goal ID
    if (isNaN(goalId)) {
      return NextResponse.json({ error: "Invalid goal ID" }, { status: 400 });
    }

    // Check if goal exists
    const existingGoal = await prisma.goal.findUnique({
      where: { id: goalId },
    });

    if (!existingGoal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    // Delete goal (subtasks will be deleted automatically due to cascade)
    await prisma.goal.delete({
      where: { id: goalId },
    });

    return NextResponse.json({ message: "Goal deleted successfully" });
  } catch (error) {
    console.error("Error deleting goal:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
