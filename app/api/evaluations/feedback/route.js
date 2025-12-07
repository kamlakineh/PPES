import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { userId, feedback, isApproved } = body;

    // Get all evaluation results for the user
    const sixtyPercent = await prisma.sixtyPercentEvaluation.findFirst({
      where: { userId }
    });

    const directorateEval = await prisma.competencyEvaluation.findFirst({
      where: { userId, type: 'directorate' }
    });

    const ownResult = await prisma.ownResultEvaluation.findFirst({
      where: { userId }
    });

    const teamEval = await prisma.competencyEvaluation.findFirst({
      where: { userId, type: 'team' }
    });

    // Calculate total
    const plan60Result = sixtyPercent?.totalResult || 0;
    const directorate15Result = directorateEval?.finalResult || 0;
    const own10Result = ownResult?.finalResult || 0;
    const team15Result = teamEval?.finalResult || 0;
    const totalResult = plan60Result + directorate15Result + own10Result + team15Result;

    // Check if feedback already exists
    const existingFeedback = await prisma.evaluationFeedback.findFirst({
      where: { userId }
    });

    if (existingFeedback) {
      // Update existing feedback
      const updatedFeedback = await prisma.evaluationFeedback.update({
        where: { id: existingFeedback.id },
        data: {
          plan60Result,
          directorate15Result,
          own10Result,
          team15Result,
          totalResult,
          feedback,
          isApproved,
          approvedAt: isApproved ? new Date() : null,
          approvedBy: isApproved ? body.approvedBy : null
        },
        include: {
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

      return NextResponse.json(updatedFeedback);
    } else {
      // Create new feedback
      const newFeedback = await prisma.evaluationFeedback.create({
        data: {
          userId,
          plan60Result,
          directorate15Result,
          own10Result,
          team15Result,
          totalResult,
          feedback,
          isApproved,
          approvedAt: isApproved ? new Date() : null,
          approvedBy: isApproved ? body.approvedBy : null
        },
        include: {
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

      return NextResponse.json(newFeedback);
    }
  } catch (error) {
    console.error("Error creating/updating evaluation feedback:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (userId) {
      const feedback = await prisma.evaluationFeedback.findFirst({
        where: { userId },
        include: {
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

      return NextResponse.json(feedback);
    } else {
      const feedbacks = await prisma.evaluationFeedback.findMany({
        include: {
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

      return NextResponse.json(feedbacks);
    }
  } catch (error) {
    console.error("Error fetching evaluation feedback:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
