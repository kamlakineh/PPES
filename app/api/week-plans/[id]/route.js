import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = params;

    const weekPlan = await prisma.weekPlan.findUnique({
      where: { id },
      include: {
        tasks: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            directorate: true,
            position:true
          }
        },
      },
    });

    if (!weekPlan) {
      return NextResponse.json({ error: "Week plan not found" }, { status: 404 });
    }

    return NextResponse.json(weekPlan);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
export async function PUT(req, { params }) {
  const { id } = params; // weekPlan id
  const body = await req.json();
  const { status, feedback, approvedBy, startDate, endDate, tasks } = body;

  try {
    let updateData = {};
    
    // If this is an approval update
    if (status) {
      updateData = {
        status,
        approvedAt: new Date(),
        ...(feedback && { feedback }),
        ...(approvedBy && { approvedBy })
      };
    }
    
    // If this is a plan content update
    if (startDate || endDate || tasks) {
      updateData = {
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) })
      };
    }

    const updatedPlan = await prisma.weekPlan.update({
      where: { id },
      data: updateData,
      include: {
        tasks: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            directorate: true,
            position: true
          }
        },
      },
    });

    // Emit update for status/date changes before task rewrite
    try {
      const { origin } = new URL(req.url);
      await fetch(`${origin}/api/socketio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'week-plan:updated', payload: updatedPlan }),
      });
    } catch (_) {}

    // If updating tasks, handle them separately
    if (tasks && Array.isArray(tasks)) {
      // Delete existing tasks
      await prisma.weekPlanTask.deleteMany({
        where: { weekPlanId: id }
      });

      // Create new tasks
      for (const task of tasks) {
        await prisma.weekPlanTask.create({
          data: {
            weekPlanId: id,
            task: task.task,
            monday: task.monday || false,
            tuesday: task.tuesday || false,
            wednesday: task.wednesday || false,
            thursday: task.thursday || false,
            friday: task.friday || false,
          }
        });
      }

      // Fetch updated plan with new tasks
      const finalPlan = await prisma.weekPlan.findUnique({
        where: { id },
        include: {
          tasks: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              directorate: true,
              position: true
            }
          },
        },
      });
      try {
        const { origin } = new URL(req.url);
        await fetch(`${origin}/api/socketio`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: 'week-plan:updated', payload: finalPlan }),
        });
      } catch (_) {}

      return new Response(JSON.stringify(finalPlan), {
        headers: { "Content-Type": "application/json" },
      });
    }

    
    return new Response(JSON.stringify(updatedPlan), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}

export async function DELETE(req, { params }) {
  const { id } = params;

  try {
    // Delete the week plan (this will cascade delete all related tasks)
    await prisma.weekPlan.delete({
      where: { id },
    });

    try {
      const { origin } = new URL(req.url);
      await fetch(`${origin}/api/socketio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'week-plan:deleted', payload: { id } }),
      });
    } catch (_) {}

    return new Response(JSON.stringify({ message: "Week plan deleted successfully" }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}