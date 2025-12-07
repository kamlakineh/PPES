import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const body = await req.json();

    const report = await prisma.report.update({
      where: { id: parseInt(id) },
      data: {
        resultThis:
          body.resultThis !== null && body.resultThis !== ""
            ? parseFloat(body.resultThis)
            : null,
      },
      include: {
        goal: true,
        subtask: true,
      },
    });

    return NextResponse.json(report);
  } catch (error) {
    console.error("Error updating report:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
