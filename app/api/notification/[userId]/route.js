import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET: fetch all notifications for a user
export async function GET(req, { params }) {
  try {
    const { userId } = params;
    if (!userId)
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );

    const notifications = await prisma.notification.findMany({
      where: { recid: userId },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(notifications, { status: 200 });
  } catch (error) {
    console.error("GET /api/notification/[userId] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

// PATCH: mark unread notifications as watched and return list
export async function PATCH(req, { params }) {
  try {
    const { userId } = params;
    if (!userId)
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );

    await prisma.notification.updateMany({
      where: { recid: userId, watch: false },
      data: { watch: true },
    });

    const notifications = await prisma.notification.findMany({
      where: { recid: userId },
      orderBy: { date: "desc" },
    });

    // Optionally notify clients about updates
    const io = globalThis.ioServer;
    if (io) notifications.forEach((n) => io.emit("new-notification", n));

    return NextResponse.json(notifications, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/notification/[userId] error:", error);
    return NextResponse.json(
      { error: "Failed to update notifications" },
      { status: 500 }
    );
  }
}
