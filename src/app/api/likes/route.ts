import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const storyId = searchParams.get("storyId");

  if (!storyId) {
    return NextResponse.json({ error: "storyId is required" }, { status: 400 });
  }

  const existing = await prisma.like.findUnique({
    where: { userId_storyId: { userId: session.user.id, storyId } },
  });

  if (existing) {
    return NextResponse.json({ error: "Already liked" }, { status: 409 });
  }

  await prisma.like.create({
    data: { userId: session.user.id, storyId },
  });

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const storyId = searchParams.get("storyId");

  if (!storyId) {
    return NextResponse.json({ error: "storyId is required" }, { status: 400 });
  }

  await prisma.like.deleteMany({
    where: { userId: session.user.id, storyId },
  });

  return NextResponse.json({ success: true });
}
