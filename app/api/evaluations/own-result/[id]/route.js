import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const body = await req.json();
    const { competencies, rawTotal, finalResult } = body;
    
    const evaluation = await prisma.ownResultEvaluation.update({
      where: { id: parseInt(id) },
      data: {
        rawTotal,
        finalResult,
        competencies: {
          deleteMany: {},
          create: competencies.map(comp => ({
            code: comp.code,
            description: comp.text,
            weight: comp.weight,
            value: comp.value
          }))
        }
      },
      include: {
        competencies: true,
        user: {
          select: {
            id: true,
            name: true,
            directorate: true,
            team: true
          }
        }
      }
    });

    return NextResponse.json(evaluation);
  } catch (error) {
    console.error("Error updating own result evaluation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
