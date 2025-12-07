import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  // WeekPlan
  const totalPlans = await prisma.weekPlan.count({
    where: { approvedAt: { gte: sevenDaysAgo } },
  });
  const approvedPlans = await prisma.weekPlan.count({
    where: {
      status: "Approved",
      approvedBy: { not: null },
      approvedAt: { gte: sevenDaysAgo },
    },
  });

  // WeekReport
  const totalReports = await prisma.weekReport.count({
    where: { approvedAt: { gte: sevenDaysAgo } },
  });
  const approvedReports = await prisma.weekReport.count({
    where: {
      status: "Approved",
      approvedBy: { not: null },
      approvedAt: { gte: sevenDaysAgo },
    },
  });

  // For BarChart: group by approvedBy
  const plansByDirector = await prisma.weekPlan.groupBy({
    by: ["approvedBy"],
    where: {
      status: "Approved",
      approvedBy: { not: null },
      approvedAt: { gte: sevenDaysAgo },
    },
    _count: { _all: true },
  });
  const reportsByDirector = await prisma.weekReport.groupBy({
    by: ["approvedBy"],
    where: {
      status: "Approved",
      approvedBy: { not: null },
      approvedAt: { gte: sevenDaysAgo },
    },
    _count: { _all: true },
  });

  return NextResponse.json({
    totalPlans,
    approvedPlans,
    totalReports,
    approvedReports,
    plansByDirector,
    reportsByDirector,
  });
}
