import StoryCard from "@/components/StoryCard";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

interface StoryData {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  createdAt: string | Date;
  author: { id: string; name: string; avatar: string | null };
  tags: { tag: { id: string; name: string } }[];
  likeCount: number;
  commentCount: number;
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const tagName = decodeURIComponent(name);

  const storiesRaw = await prisma.story.findMany({
    where: {
      published: true,
      tags: { some: { tag: { name: tagName } } },
    },
    include: {
      author: { select: { id: true, name: true, avatar: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const stories: StoryData[] = storiesRaw.map((s) => ({
    ...s,
    likeCount: s._count.likes,
    commentCount: s._count.comments,
  }));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="text-sm text-gray-500 hover:text-gray-700 transition mb-4 inline-block"
      >
        &larr; Back to all stories
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          #{tagName}
        </h1>
        <p className="text-gray-500">
          {stories.length} {stories.length === 1 ? "story" : "stories"} with
          this tag
        </p>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          No stories found with this tag.
        </div>
      ) : (
        <div className="grid gap-6">
          {stories.map((story) => (
            <StoryCard key={story.id} {...story} />
          ))}
        </div>
      )}
    </div>
  );
}
