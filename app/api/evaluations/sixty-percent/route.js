import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, totalResult, rows } = body;

    // Create the main evaluation record
    const evaluation = await prisma.sixtyPercentEvaluation.create({
      data: {
        userId,
        totalResult,
        rows: {
          create: rows.map(row => ({
            code: row.code,
            description: row.desc,
            planned: row.A,
            achieved: row.B,
            weight: row.weight,
            percentage: row.D,
            result: row.E,
          }))
        }
      },
      include: {
        rows: true,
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
    console.error("Error creating sixty percent evaluation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    const whereClause = userId ? { userId } : {};

    const evaluations = await prisma.sixtyPercentEvaluation.findMany({
      where: whereClause,
      include: {
        rows: true,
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
    console.error("Error fetching sixty percent evaluations:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
