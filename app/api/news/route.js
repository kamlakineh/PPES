import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all news
export async function GET() {
  try {
    const newsList = await prisma.news.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(newsList);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST create news
export async function POST(req) {
  try {
    const { news, forWho } = await req.json();
    const created = await prisma.news.create({ data: { news, forWho } });
    return NextResponse.json(created);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT edit news
export async function PUT(req) {
  try {
    const { id, news, forWho } = await req.json();
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const updated = await prisma.news.update({
      where: { id: Number(id) },
      data: { news, forWho },
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE news
export async function DELETE(req) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    await prisma.news.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
