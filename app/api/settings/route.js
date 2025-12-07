import { prisma } from "@/lib/prisma";
import { broadcastSettings } from "./stream/route";

export async function GET() {
  let settings = await prisma.settings.findFirst();
  if (!settings) {
    settings = await prisma.settings.create({
      data: { evaluation: false, ownEvaluation: false },
    });
  }
  return new Response(JSON.stringify(settings), { status: 200 });
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    const { evaluation, ownEvaluation } = body;

    let settings = await prisma.settings.findFirst();

    if (!settings) {
      // Create new settings if none exist
      settings = await prisma.settings.create({
        data: { 
          evaluation: evaluation ?? false, 
          ownEvaluation: ownEvaluation ?? false 
        },
      });
    } else {
      // Update existing settings - only update fields that are provided
      const updateData = {};
      if (evaluation !== undefined) updateData.evaluation = evaluation;
      if (ownEvaluation !== undefined) updateData.ownEvaluation = ownEvaluation;
      
      settings = await prisma.settings.update({
        where: { id: settings.id },
        data: updateData,
      });
    }

    // Broadcast new settings to all SSE clients
    broadcastSettings(settings);

    return new Response(JSON.stringify(settings), { status: 200 });
  } catch (error) {
    console.error("PATCH error:", error);
    return new Response(JSON.stringify({ error: "Failed to update settings" }), { status: 500 });
  }
}
