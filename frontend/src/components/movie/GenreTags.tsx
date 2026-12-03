import type { Genre } from "@/types/movie";

export default function GenreTags({ genres }: { genres?: Genre[] }) {
  if (!genres || genres.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {genres.map((g) => (
        <span
          key={g.id}
          className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
        >
          {g.name}
        </span>
      ))}
    </div>
  );
}
