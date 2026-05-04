import Link from "next/link";

interface TagBadgeProps {
  name: string;
  clickable?: boolean;
}

export default function TagBadge({ name, clickable = true }: TagBadgeProps) {
  const className =
    "inline-block text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium";

  if (clickable) {
    return (
      <Link href={`/tags/${encodeURIComponent(name)}`} className={className}>
        {name}
      </Link>
    );
  }

  return <span className={className}>{name}</span>;
}
