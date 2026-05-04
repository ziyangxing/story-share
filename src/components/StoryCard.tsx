import Link from "next/link";
import TagBadge from "./TagBadge";

interface StoryCardProps {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  createdAt: string | Date;
  author: {
    id: string;
    name: string;
    avatar: string | null;
  };
  tags: { tag: { id: string; name: string } }[];
  likeCount: number;
  commentCount: number;
}

export default function StoryCard({
  id,
  title,
  excerpt,
  coverImage,
  createdAt,
  author,
  tags,
  likeCount,
  commentCount,
}: StoryCardProps) {
  const displayExcerpt =
    excerpt ||
    (typeof window === "undefined"
      ? ""
      : document
          .createElement("div")
          .innerHTML?.replace(/<[^>]*>/g, "")
          .slice(0, 200) + "...");

  return (
    <article className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition group">
      {coverImage && (
        <Link href={`/stories/${id}`}>
          <img
            src={coverImage}
            alt={title}
            className="w-full h-48 object-cover"
          />
        </Link>
      )}
      <div className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Link
            href={`/users/${author.id}`}
            className="text-sm text-gray-700 hover:text-indigo-600 transition font-medium"
          >
            {author.name}
          </Link>
          <span className="text-gray-400 text-sm">·</span>
          <time className="text-sm text-gray-400">
            {new Date(createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
        </div>

        <Link href={`/stories/${id}`} className="block group-hover:no-underline">
          <h2 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition line-clamp-2">
            {title}
          </h2>
        </Link>

        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {displayExcerpt}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            {tags.map((st) => (
              <TagBadge key={st.tag.id} name={st.tag.name} />
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <span>{likeCount} likes</span>
            <span>{commentCount} comments</span>
          </div>
        </div>
      </div>
    </article>
  );
}
