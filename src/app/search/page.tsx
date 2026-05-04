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

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params.q || "";

  const where: Record<string, unknown> = { published: true };
  if (query) {
    where.OR = [
      { title: { contains: query } },
      { content: { contains: query } },
    ];
  }

  const storiesRaw = query
    ? await prisma.story.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, avatar: true } },
          tags: { include: { tag: true } },
          _count: { select: { likes: true, comments: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      })
    : [];

  const stories: StoryData[] = storiesRaw.map((s) => ({
    ...s,
    likeCount: s._count.likes,
    commentCount: s._count.comments,
  }));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Explore Stories
        </h1>
        <form action="/search" method="GET" className="flex gap-3 max-w-lg">
          <input
            name="q"
            defaultValue={query}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            placeholder="Search stories..."
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            Search
          </button>
        </form>
      </div>

      {query && (
        <p className="text-sm text-gray-500 mb-6">
          {stories.length} results for &quot;{query}&quot;
        </p>
      )}

      {stories.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          {query
            ? "No stories found matching your search."
            : "Enter a search term to find stories."}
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
