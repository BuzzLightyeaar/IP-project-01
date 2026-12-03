"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/movie/api";
import type { Genre } from "@/types/movie";

type Props = { value: string[]; onChange: (ids: string[]) => void };

export default function GenrePicker({ value, onChange }: Props) {
  const [genres, setGenres] = useState<Genre[]>([]);

  useEffect(() => {
    api<Genre[]>("/genres")
      .then(setGenres)
      .catch(() => {});
  }, []);

  const toggle = (id: string) =>
    onChange(
      value.includes(id) ? value.filter((x) => x !== id) : [...value, id],
    );

  return (
    <div className="flex flex-wrap gap-2">
      {genres.map((g) => {
        const on = value.includes(g.id);
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => toggle(g.id)}
            aria-pressed={on}
            className={`rounded-full border px-3 py-1 text-sm ${
              on
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-stone-300 hover:border-amber-600 dark:border-stone-700"
            }`}
          >
            {g.name}
          </button>
        );
      })}
    </div>
  );
}
