import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, competencies, rawTotal, finalResult } = body;

    // Check if evaluation already exists for this user
    const existingEvaluation = await prisma.ownResultEvaluation.findFirst({
      where: { userId }
    });

    if (existingEvaluation) {
      // Update existing evaluation
      const evaluation = await prisma.ownResultEvaluation.update({
        where: { id: existingEvaluation.id },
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
    } else {
      // Create new evaluation
      const evaluation = await prisma.ownResultEvaluation.create({
        data: {
          userId,
          rawTotal,
          finalResult,
          competencies: {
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
    }
  } catch (error) {
    console.error("Error creating/updating own result evaluation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (userId) {
      const evaluation = await prisma.ownResultEvaluation.findFirst({
        where: { userId },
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
    } else {
      const evaluations = await prisma.ownResultEvaluation.findMany({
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

      return NextResponse.json(evaluations);
    }
  } catch (error) {
    console.error("Error fetching own result evaluations:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
