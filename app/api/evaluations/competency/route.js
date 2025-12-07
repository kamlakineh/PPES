import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, type, rawTotal, finalResult, competencies } = body;

    // Create the main evaluation record
    const evaluation = await prisma.competencyEvaluation.create({
      data: {
        userId,
        type,
        rawTotal,
        finalResult,
        competencies: {
          create: competencies.map(comp => ({
            code: comp.code,
            description: comp.text,
            weight: comp.weight,
            value: comp.value,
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

    return NextResponse.json(evaluation, { status: 201 });
  } catch (error) {
    console.error("Error creating competency evaluation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const type = searchParams.get('type');

    const whereClause = {};
    if (userId) whereClause.userId = userId;
    if (type) whereClause.type = type;

    const evaluations = await prisma.competencyEvaluation.findMany({
      where: whereClause,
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
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(evaluations);
  } catch (error) {
    console.error("Error fetching competency evaluations:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


