import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const whereClause = userId ? { userId } : {};

    const weekReports = await prisma.weekReport.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            directorate: true,
            position: true,
          },
        },
        tasks: {
          select: {
            id: true,
            weekendTask: true,
            progress: true,
            respond: true,
            notCompleteTask: true,
          },
        },
      },
    });

    return NextResponse.json(weekReports);
  } catch (error) {
    console.error("Error fetching week reports:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
