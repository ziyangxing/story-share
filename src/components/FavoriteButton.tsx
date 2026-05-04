"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface FavoriteButtonProps {
  storyId: string;
  initialCount: number;
}

export default function FavoriteButton({ storyId, initialCount }: FavoriteButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [favorited, setFavorited] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (!session) {
      router.push("/login");
      return;
    }

    if (loading) return;
    setLoading(true);

    const method = favorited ? "DELETE" : "POST";
    const res = await fetch(`/api/favorites?storyId=${storyId}`, { method });

    if (res.ok) {
      setFavorited(!favorited);
      setCount((c) => (favorited ? c - 1 : c + 1));
    }

    setLoading(false);
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`flex items-center gap-1.5 text-sm transition ${
        favorited
          ? "text-yellow-500"
          : "text-gray-400 hover:text-yellow-500"
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={favorited ? "currentColor" : "none"}
        stroke="currentColor"
        className="w-5 h-5"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
        />
      </svg>
      <span>{count}</span>
    </button>
  );
}
