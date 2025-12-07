import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = params;

    const weekReport = await prisma.weekReport.findUnique({
      where: { id },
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

    if (!weekReport) {
      return NextResponse.json({ error: "Week report not found" }, { status: 404 });
    }

    return NextResponse.json(weekReport);
  } catch (error) {
    console.error("Error fetching week report:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  const { id } = params; // weekReport id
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
    
    // If this is a report content update
    if (startDate || endDate || tasks) {
      updateData = {
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) })
      };
    }

    const updatedReport = await prisma.weekReport.update({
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
    try {
      const { origin } = new URL(req.url);
      await fetch(`${origin}/api/socketio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'week-report:updated', payload: updatedReport }),
      });
    } catch (_) {}

    // If updating tasks, handle them separately
    if (tasks && Array.isArray(tasks)) {
      // Delete existing tasks
      await prisma.weekReportTask.deleteMany({
        where: { weekReportId: id }
      });

      // Create new tasks
      for (const task of tasks) {
        await prisma.weekReportTask.create({
          data: {
            weekReportId: id,
            weekendTask: task.weekendTask,
            progress: task.progress && !isNaN(parseFloat(task.progress)) ? parseFloat(task.progress) : null,
            notCompleteTask: task.notCompleteTask && !isNaN(parseFloat(task.notCompleteTask)) ? parseFloat(task.notCompleteTask) : null,
            whyNotComplete: task.whyNotComplete || "",
            respond: task.respond || "",
          }
        });
      }

      // Fetch updated report with new tasks
      const finalReport = await prisma.weekReport.findUnique({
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
          body: JSON.stringify({ event: 'week-report:updated', payload: finalReport }),
        });
      } catch (_) {}

      return new Response(JSON.stringify(finalReport), {
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(updatedReport), {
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
    // Delete the week report (this will cascade delete all related tasks)
    await prisma.weekReport.delete({
      where: { id },
    });
    try {
      const { origin } = new URL(req.url);
      await fetch(`${origin}/api/socketio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'week-report:deleted', payload: { id } }),
      });
    } catch (_) {}

    return new Response(JSON.stringify({ message: "Week report deleted successfully" }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
}