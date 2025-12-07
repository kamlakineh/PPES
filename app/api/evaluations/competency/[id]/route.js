import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { rawTotal, finalResult, competencies } = body;

    // Update parent evaluation
    const updated = await prisma.competencyEvaluation.update({
      where: { id: parseInt(id) },
      data: {
        rawTotal,
        finalResult,
      },
      include: {
        competencies: true,
        user: { select: { id: true, name: true, directorate: true, team: true } },
      },
    });

    // Update or create competency rows if provided
    if (Array.isArray(competencies)) {
      for (const comp of competencies) {
        if (comp.id) {
          await prisma.competencyRow.update({
            where: { id: comp.id },
            data: {
              value: comp.value ?? null,
              weight: comp.weight ?? updated.competencies.find(c => c.id === comp.id)?.weight ?? null,
            },
          });
        } else {
          await prisma.competencyRow.create({
            data: {
              evaluationId: updated.id,
              code: comp.code,
              description: comp.description || comp.text,
              weight: comp.weight ?? null,
              value: comp.value ?? null,
            },
          });
        }
      }
    }

    const result = await prisma.competencyEvaluation.findUnique({
      where: { id: updated.id },
      include: {
        competencies: true,
        user: { select: { id: true, name: true, directorate: true, team: true } },
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating competency evaluation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}



