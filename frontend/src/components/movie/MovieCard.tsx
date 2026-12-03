import Link from "next/link";
import type { MovieListItem } from "@/types/movie";
import { mainPicture } from "@/lib/movie/utils";
import { RatingBadge } from "./Rating";
import GenreTags from "./GenreTags";

const join = (a: string[]) => (a.length ? a.join(", ") : "—");

export default function MovieCard({ movie }: { movie: MovieListItem }) {
  const pic = mainPicture(movie.pictures);
  return (
    <div className="group mb-4 flex gap-4 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 p-4 shadow-sm transition-shadow hover:shadow-md dark:border-stone-800 dark:bg-stone-900">
      <Link
        href={`/movie/${movie.id}`}
        className="h-36 w-24 shrink-0 overflow-hidden rounded bg-stone-200 dark:bg-stone-800"
      >
        {pic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pic}
            alt={movie.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center text-xs text-stone-500">
            Зураггүй
          </div>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold">
          <Link href={`/movie/${movie.id}`} className="hover:text-amber-600">
            {movie.title}{" "}
            <span className="font-normal text-stone-500">
              ({movie.released})
            </span>
          </Link>
        </h2>
        <div className="mt-1">
          <GenreTags genres={movie.genres} />
        </div>

        {movie.tagline && (
          <p className="mt-1 line-clamp-2 text-sm italic text-stone-600 dark:text-stone-400">
            {movie.tagline}
          </p>
        )}

        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          <RatingBadge
            label={`Хэрэглэгчид (${movie.rating_count})`}
            value={movie.avg_rating}
          />
          <RatingBadge label="IMDb" value={movie.imdb_rating} />
        </div>

        <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
          <div>
            <dt className="inline text-stone-500">Найруулагч: </dt>
            <dd className="inline">{join(movie.directors)}</dd>
          </div>
          <div>
            <dt className="inline text-stone-500">Продюсер: </dt>
            <dd className="inline">{join(movie.producers)}</dd>
          </div>
          <div>
            <dt className="inline text-stone-500">Зохиолч: </dt>
            <dd className="inline">{join(movie.writers)}</dd>
          </div>
        </dl>

        {movie.cast.length > 0 && (
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
            {movie.cast.map((c, i) => (
              <span key={c.actor_id + i}>
                {i > 0 && " · "}
                {c.roles.length > 0 && `${c.roles.join("/")} : `}
                <Link
                  href={`/movie/persons/${c.actor_id}`}
                  className="hover:text-amber-600"
                >
                  {c.actor}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
