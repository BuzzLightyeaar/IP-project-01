"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/components/movie/AuthContext";
import MovieForm from "@/components/movie/MovieForm";
import { api } from "@/lib/movie/api";
import type { Movie } from "@/types/movie";

export default function NewMoviePage() {
  const router = useRouter();
  const { isAdmin, loading } = useAuth();
  if (loading) return <p className="text-stone-500">Ачаалж байна…</p>;
  if (!isAdmin) return <p>Кино нэмэх эрх зөвхөн admin-д байна.</p>;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold">Кино нэмэх</h1>
      <MovieForm
        submitLabel="Кино нэмэх"
        onSubmit={async (body) => {
          const m = await api<Movie>("/movies", { method: "POST", json: body });
          router.push(`/movie/${m.id}`);
        }}
      />
    </div>
  );
}
