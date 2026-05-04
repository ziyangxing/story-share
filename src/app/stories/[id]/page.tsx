import { notFound } from "next/navigation";
import Link from "next/link";
import TagBadge from "@/components/TagBadge";
import LikeButton from "@/components/LikeButton";
import FavoriteButton from "@/components/FavoriteButton";
import CommentSection from "@/components/CommentSection";
import { prisma } from "@/lib/prisma";

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const story = await prisma.story.findUnique({
    where: { id },
    include: {
      author: {
        select: { id: true, name: true, avatar: true, bio: true },
      },
      tags: {
        include: { tag: true },
      },
      _count: {
        select: { likes: true, comments: true, favorites: true },
      },
    },
  });

  if (!story) {
    notFound();
  }

  const storyData = {
    ...story,
    likeCount: story._count.likes,
    commentCount: story._count.comments,
    favoriteCount: story._count.favorites,
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="text-sm text-gray-500 hover:text-gray-700 transition mb-6 inline-block"
      >
        &larr; Back to stories
      </Link>

      <article>
        {storyData.coverImage && (
          <img
            src={storyData.coverImage}
            alt={storyData.title}
            className="w-full h-64 object-cover rounded-xl mb-6"
          />
        )}

        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          {storyData.title}
        </h1>

        <div className="flex items-center gap-3 mb-6">
          <Link
            href={`/users/${storyData.author.id}`}
            className="flex items-center gap-2"
          >
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
              {storyData.author.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {storyData.author.name}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(storyData.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-4 mb-8 pb-8 border-b border-gray-200">
          <LikeButton
            storyId={storyData.id}
            initialCount={storyData.likeCount}
          />
          <FavoriteButton
            storyId={storyData.id}
            initialCount={storyData.favoriteCount}
          />
          <span className="text-sm text-gray-400">
            {storyData.commentCount} comments
          </span>
        </div>

        {storyData.tags?.length > 0 && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            {storyData.tags.map(
              (st: { tag: { id: string; name: string } }) => (
                <TagBadge key={st.tag.id} name={st.tag.name} />
              ),
            )}
          </div>
        )}

        <div className="prose prose-lg max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed">
          {storyData.content}
        </div>
      </article>

      <div className="mt-12 pt-8 border-t border-gray-200">
        <CommentSection storyId={storyData.id} />
      </div>
    </div>
  );
}
