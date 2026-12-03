"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import PersonThumb from "@/components/movie/PersonThumb";
import { RatingBadge } from "@/components/movie/Rating";
import { api } from "@/lib/movie/api";
import {
  btnCls,
  btnDangerCls,
  btnGhostCls,
  inputCls,
  panelCls,
} from "@/lib/movie/ui";
import { fmtBorn, mainPicture } from "@/lib/movie/utils";
import type { Movie, PersonLite } from "@/types/movie";
import GenreTags from "@/components/movie/GenreTags";
import Trailer from "@/components/movie/Trailer";
import StarRating from "@/components/movie/StarRating";

function PeopleLine({
  label,
  people,
}: {
  label: string;
  people: PersonLite[];
}) {
  if (people.length === 0) return null;
  return (
    <p className="text-sm">
      <span className="text-stone-500">{label}: </span>
      {people.map((p, i) => (
        <span key={p.id}>
          {i > 0 && ", "}
          <Link
            href={`/movie/persons/${p.id}`}
            className="hover:text-amber-600 hover:underline"
          >
            {p.name}
          </Link>
        </span>
      ))}
    </p>
  );
}

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAdmin } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [error, setError] = useState("");
  const [activePic, setActivePic] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<Movie>(`/movies/${id}`)
      .then((m) => {
        setMovie(m);
        setScore(m.my_rating?.rating ?? 0);
        setComment(m.my_rating?.comment ?? "");
      })
      .catch((e) => setError(e.message));
  }, [id]);

  // нэвтрэлт өөрчлөгдөхөд my_rating шинэчлэгдэнэ
  useEffect(load, [load, user?.id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!movie) return <p className="text-stone-500">Ачаалж байна…</p>;

  const mainUrl = activePic ?? mainPicture(movie.pictures);

  async function saveRating() {
    if (!score) return;
    setBusy(true);
    try {
      setMovie(
        await api<Movie>(`/movies/${id}/rating`, {
          method: "PUT",
          json: { rating: score, comment },
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function removeRating() {
    setMovie(await api<Movie>(`/movies/${id}/rating`, { method: "DELETE" }));
    setScore(0);
    setComment("");
  }

  async function remove() {
    if (!confirm(`«${movie!.title}» киног устгах уу?`)) return;
    await api(`/movies/${id}`, { method: "DELETE" });
    router.push("/movie");
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-8 md:grid-cols-[280px_1fr]">
        <div>
          <div className="aspect-[2/3] overflow-hidden rounded bg-stone-200 dark:bg-stone-800">
            {mainUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mainUrl}
                alt={movie.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-stone-500">
                Зураггүй
              </div>
            )}{" "}
          </div>
          {movie.pictures.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {movie.pictures.map((p, i) => (
                <button
                  key={p.id ?? i}
                  onClick={() => setActivePic(p.url)}
                  aria-label={`Зураг ${i + 1}`}
                  className={`h-16 w-12 overflow-hidden rounded border-2 ${mainUrl === p.url ? "border-amber-600" : "border-transparent"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-semibold">
            {movie.title}{" "}
            <span className="font-normal text-stone-500">
              ({movie.released})
            </span>
          </h1>
          <GenreTags genres={movie.genres} />
          {movie.tagline && (
            <p className="italic text-stone-600 dark:text-stone-400">
              {movie.tagline}
            </p>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <RatingBadge
              label={`Хэрэглэгчдийн дундаж (${movie.rating_count})`}
              value={movie.avg_rating}
            />
            <RatingBadge label="IMDb" value={movie.imdb_rating} />
          </div>
          <PeopleLine label="Найруулагч" people={movie.directors} />
          <PeopleLine label="Продюсер" people={movie.producers} />
          <PeopleLine label="Зохиолч" people={movie.writers} />
          {isAdmin && (
            <div className="flex gap-2 pt-2">
              <Link href={`/movie/${id}/edit`} className={btnGhostCls}>
                Засах
              </Link>
              <button className={btnDangerCls} onClick={remove}>
                Устгах
              </button>
            </div>
          )}
        </div>
      </div>
      <Trailer url={movie.trailer_url} title={movie.title} />
      <section>
        <h2 className="mb-3 text-xl font-semibold">Жүжигчид</h2>
        {movie.cast.length === 0 ? (
          <p className="text-stone-500">Жүжигчин бүртгээгүй байна.</p>
        ) : (
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {movie.cast.map((c) => (
              <li
                key={c.id}
                className="border-b border-stone-200 dark:border-stone-800"
              >
                <Link
                  href={`/movie/persons/${c.id}`}
                  className="flex items-center gap-3 py-2 hover:text-amber-600"
                >
                  <PersonThumb p={c} size={48} />
                  <span>
                    <span className="block font-medium">{c.name}</span>
                    <span className="block text-sm text-stone-600 dark:text-stone-400">
                      {c.roles.length
                        ? `дүр: ${c.roles.join(", ")}`
                        : "дүр заагаагүй"}
                    </span>
                    <span className="block text-xs text-stone-500">
                      Төрсөн: {fmtBorn(c)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`${panelCls} space-y-3`}>
        <h2 className="text-xl font-semibold">
          <span className="text-amber-500">★</span> Таны үнэлгээ
        </h2>
        {user ? (
          <>
            <StarRating value={score} onChange={setScore} />
            <input
              className={inputCls}
              placeholder="Сэтгэгдэл (заавал биш)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                className={btnCls}
                disabled={!score || busy}
                onClick={saveRating}
              >
                {movie.my_rating ? "Үнэлгээ шинэчлэх" : "Үнэлгээ өгөх"}
              </button>
              {movie.my_rating && (
                <button className={btnGhostCls} onClick={removeRating}>
                  Үнэлгээ устгах
                </button>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm">
            Үнэлгээ өгөхийн тулд{" "}
            <Link
              href="/movie/login"
              className="text-amber-700 hover:underline"
            >
              нэвтэрнэ үү
            </Link>
            .
          </p>
        )}
      </section>

      {movie.reviews.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold">Сэтгэгдлүүд</h2>
          <ul className="space-y-3">
            {movie.reviews.map((r) => (
              <li
                key={r.user_id}
                className="border-b border-stone-200 pb-3 dark:border-stone-800"
              >
                <p className="text-sm">
                  <span className="font-medium">{r.user}</span>{" "}
                  <span className="font-semibold text-amber-600">
                    {Number(r.rating).toFixed(1)}
                  </span>
                </p>
                {r.comment && (
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {r.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
