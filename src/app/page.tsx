import Link from "next/link";
import StoryCard from "@/components/StoryCard";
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

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const [storiesRaw, total] = await Promise.all([
    prisma.story.findMany({
      where: { published: true },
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
    prisma.story.count({ where: { published: true } }),
  ]);

  const stories: StoryData[] = storiesRaw.map((s) => ({
    ...s,
    likeCount: s._count.likes,
    commentCount: s._count.comments,
  }));

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Discover Stories
        </h1>
        <p className="text-gray-500">
          Read and share stories from people around the world.
        </p>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-gray-700 mb-2">
            No stories yet
          </h2>
          <p className="text-gray-500 mb-6">
            Be the first to share your story!
          </p>
          <Link
            href="/stories/new"
            className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            Write a Story
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-6">
            {stories.map((story) => (
              <StoryCard key={story.id} {...story} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {page > 1 && (
                <Link
                  href={`/?page=${page - 1}`}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Previous
                </Link>
              )}
              <span className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={`/?page=${page + 1}`}
                  className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
