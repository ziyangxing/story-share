import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");
  const tag = searchParams.get("tag");
  const search = searchParams.get("search");
  const authorId = searchParams.get("authorId");
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = { published: true };

  if (tag) {
    where.tags = { some: { tag: { name: tag } } };
  }

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { content: { contains: search } },
    ];
  }

  if (authorId) {
    where.authorId = authorId;
  }

  const [stories, total] = await Promise.all([
    prisma.story.findMany({
      where,
      include: {
        author: {
          select: { id: true, name: true, avatar: true },
        },
        tags: {
          include: { tag: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.story.count({ where }),
  ]);

  return NextResponse.json({
    stories: stories.map((s) => ({
      ...s,
      likeCount: s._count.likes,
      commentCount: s._count.comments,
      _count: undefined,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, content, excerpt, coverImage, tags } = await request.json();

  if (!title || !content) {
    return NextResponse.json(
      { error: "Title and content are required" },
      { status: 400 },
    );
  }

  const story = await prisma.story.create({
    data: {
      title,
      content,
      excerpt: excerpt || content.replace(/<[^>]*>/g, "").slice(0, 200),
      coverImage: coverImage || null,
      authorId: session.user.id,
      tags: tags?.length
        ? {
            create: await Promise.all(
              (tags as string[]).map(async (tagName) => {
                const tag = await prisma.tag.upsert({
                  where: { name: tagName.trim() },
                  update: {},
                  create: { name: tagName.trim() },
                });
                return { tagId: tag.id };
              }),
            ),
          }
        : undefined,
    },
    include: {
      author: {
        select: { id: true, name: true, avatar: true },
      },
      tags: {
        include: { tag: true },
      },
    },
  });

  return NextResponse.json(story, { status: 201 });
}
