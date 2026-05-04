import { redirect } from "next/navigation";
import StoryCard from "@/components/StoryCard";
import Link from "next/link";
import { auth } from "@/lib/auth";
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

export default async function FavoritesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    include: {
      story: {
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
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const stories: StoryData[] = favorites.map((f) => ({
    ...f.story,
    likeCount: f.story._count.likes,
    commentCount: f.story._count.comments,
  }));

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        My Favorites
      </h1>
      <p className="text-gray-500 mb-8">
        Stories you&apos;ve saved for later.
      </p>

      {stories.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 mb-4">No favorites yet.</p>
          <Link
            href="/"
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Discover stories
          </Link>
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
