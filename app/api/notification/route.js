import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Create notification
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

// POST: create a notification
export async function POST(req) {
  try {
    const body = await req.json();
    const { recid, sender, receiver, task, position, directorate } = body;

    const notification = await prisma.notification.create({
      data: { recid, sender, receiver, task, position, directorate },
    });

    // Emit to Socket.IO clients if server exports io instance on globalThis
    const io = globalThis.ioServer;
    if (io) io.emit("new-notification", notification);

    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    console.error("POST /api/notification error:", error);
    return NextResponse.json(
      { error: "Failed to create notification" },
      { status: 500 }
    );
  }
}

// PATCH: Mark all notifications for a user as watched
export async function PATCH(req, { params }) {
  try {
    const { userId } = params;

    if (!userId)
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );

    // Update unread notifications
    await prisma.notification.updateMany({
      where: { recid: userId, watch: false },
      data: { watch: true },
    });

    // Fetch all notifications for user
    const notifications = await prisma.notification.findMany({
      where: { recid: userId },
      orderBy: { date: "desc" },
    });

    // Emit updated notifications
    const io = globalThis.ioServer;
    if (io) notifications.forEach((n) => io.emit("new-notification", n));

    return NextResponse.json(notifications, { status: 200 });
  } catch (error) {
    console.error("PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update notifications" },
      { status: 500 }
    );
  }
}
