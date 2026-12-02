import type { PersonLite } from "@/types/movie";

export default function PersonThumb({ p, size = 48 }: { p: PersonLite; size?: number }) {
  return p.picture_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={p.picture_url} alt={p.name} className="rounded object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="flex items-center justify-center rounded bg-stone-200 text-stone-500 dark:bg-stone-800"
      style={{ width: size, height: size }}
    >
      {p.name.slice(0, 1)}
    </span>
  );
}
