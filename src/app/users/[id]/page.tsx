import { notFound } from "next/navigation";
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

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      avatar: true,
      createdAt: true,
    },
  });

  if (!user) {
    notFound();
  }

  const storiesRaw = await prisma.story.findMany({
    where: { published: true, authorId: id },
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
      <div className="bg-white rounded-xl border border-gray-200 p-8 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-2xl">
            {user.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
            <p className="text-gray-500 text-sm">
              Joined{" "}
              {new Date(user.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
              })}
            </p>
            {user.bio && (
              <p className="text-gray-600 mt-2">{user.bio}</p>
            )}
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-gray-900 mb-4">
        Stories by {user.name}
      </h2>

      {stories.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          No stories published yet.
        </div>
      ) : (
        <div className="grid gap-6">
          {stories.map((story) => (
            <StoryCard key={story.id} {...story} />
          ))}
        </div>
      )}

      <div className="mt-6 text-center">
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-gray-700 transition"
        >
          &larr; Back to all stories
        </Link>
      </div>
    </div>
  );
}
