"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import MovieCard from "@/components/movie/MovieCard";
import Pagination from "@/components/movie/Pagination";
import { api } from "@/lib/movie/api";
import { btnCls, inputCls } from "@/lib/movie/ui";
import type { MovieListItem, Paged } from "@/types/movie";
import GenrePicker from "@/components/movie/GenrePicker";

const PAGE_SIZE = 20;
const EMPTY = {
  q: "",
  actor: "",
  director: "",
  producer: "",
  writer: "",
  min_imdb: "",
  min_user: "",
  sort: "imdb_desc",
};
type Filters = typeof EMPTY;

export default function MovieListPage() {
  const { isAdmin } = useAuth();
  const [f, setF] = useState<Filters>(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<MovieListItem> | null>(null);
  const [error, setError] = useState("");
  const [genreIds, setGenreIds] = useState<string[]>([]);
  const [genreMode, setGenreMode] = useState<"all" | "any">("all");

  function set<K extends keyof Filters>(k: K, v: string) {
    setF((s) => ({ ...s, [k]: v }));
    setPage(1);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams({
        page: String(page),
        page_size: String(PAGE_SIZE),
        sort: f.sort,
      });
      if (genreIds.length) {
        p.set("genres", genreIds.join(","));
        p.set("genre_mode", genreMode);
      }
      (
        [
          "q",
          "actor",
          "director",
          "producer",
          "writer",
          "min_imdb",
          "min_user",
        ] as const
      ).forEach((k) => {
        if (f[k]) p.set(k, f[k]);
      });
      api<Paged<MovieListItem>>(`/movies?${p}`)
        .then((d) => {
          setData(d);
          setError("");
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [f, page, genreIds, genreMode]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Кино жагсаалт</h1>
        {isAdmin && (
          <Link href="/movie/new" className={btnCls}>
            Кино нэмэх
          </Link>
        )}
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          className={inputCls}
          placeholder="Киноны нэр"
          value={f.q}
          onChange={(e) => set("q", e.target.value)}
        />
        <input
          className={inputCls}
          placeholder="Жүжигчин"
          value={f.actor}
          onChange={(e) => set("actor", e.target.value)}
        />
        <input
          className={inputCls}
          placeholder="Найруулагч"
          value={f.director}
          onChange={(e) => set("director", e.target.value)}
        />
        <input
          className={inputCls}
          placeholder="Продюсер"
          value={f.producer}
          onChange={(e) => set("producer", e.target.value)}
        />
        <input
          className={inputCls}
          placeholder="Зохиолч"
          value={f.writer}
          onChange={(e) => set("writer", e.target.value)}
        />
        <input
          className={inputCls}
          type="number"
          min={0}
          max={10}
          step={0.1}
          placeholder="IMDb доод оноо (жш: 7.5)"
          value={f.min_imdb}
          onChange={(e) => set("min_imdb", e.target.value)}
        />
        <input
          className={inputCls}
          type="number"
          min={0}
          max={10}
          step={0.1}
          placeholder="Хэрэглэгчийн доод оноо"
          value={f.min_user}
          onChange={(e) => set("min_user", e.target.value)}
        />
        <select
          className={inputCls}
          value={f.sort}
          onChange={(e) => set("sort", e.target.value)}
        >
          <option value="imdb_desc">IMDb өндрөөс нь</option>
          <option value="imdb_asc">IMDb нижээс нь</option>
          <option value="user_desc">Хэрэглэгчийн үнэлгээгээр</option>
          <option value="released_desc">Шинэ кино эхэнд</option>
          <option value="title">Нэрээр (А-Я)</option>
        </select>
      </div>
      <div className="mb-6">
        <div className="mb-2 items-center gap-3 text-sm">
          <span className="text-stone-500">Төрөл:</span>
          <select
            className={inputCls}
            value={genreMode}
            onChange={(e) => {
              setGenreMode(e.target.value as "all" | "any");
              setPage(1);
            }}
          >
            <option value="all">Бүгдийг нь агуулсан</option>
            <option value="any">Аль нэгийг нь агуулсан</option>
          </select>
        </div>
        <GenrePicker
          value={genreIds}
          onChange={(ids) => {
            setGenreIds(ids);
            setPage(1);
          }}
        />
      </div>
      <button
        className={`${btnCls} mb-6`}
        onClick={() => {
          setF(EMPTY);
          setPage(1);
        }}
      >
        Шүүлтүүр цэвэрлэх
      </button>

      {error && (
        <p className="text-sm text-red-600">
          {error}. Backend (port 8000) ажиллаж байгаа эсэхийг шалгана уу.
        </p>
      )}
      {data === null && !error && (
        <p className="text-stone-500">Ачаалж байна…</p>
      )}
      {data?.items.length === 0 && (
        <p className="text-stone-500">Кино олдсонгүй.</p>
      )}
      <div>
        {data?.items.map((m) => (
          <MovieCard key={m.id} movie={m} />
        ))}
      </div>
      {data && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={data.total}
          onChange={setPage}
        />
      )}
    </div>
  );
}
