"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import MovieForm from "@/components/movie/MovieForm";
import { api } from "@/lib/movie/api";
import type { Movie } from "@/types/movie";

export default function EditMoviePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAdmin, loading } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Movie>(`/movies/${id}`).then(setMovie).catch((e) => setError(e.message));
  }, [id]);

  if (loading) return <p className="text-stone-500">Ачаалж байна…</p>;
  if (!isAdmin) return <p>Кино засах эрх зөвхөн admin-д байна.</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!movie) return <p className="text-stone-500">Ачаалж байна…</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold">Кино засах: {movie.title}</h1>
      <MovieForm
        initial={movie}
        submitLabel="Өөрчлөлтийг хадгалах"
        onSubmit={async (body) => {
          await api(`/movies/${id}`, { method: "PUT", json: body });
          router.push(`/movie/${id}`);
        }}
      />
    </div>
  );
}
