"use client";

import { useState } from "react";
import {
  btnCls,
  btnGhostCls,
  inputCls,
  labelCls,
  panelCls,
} from "@/lib/movie/ui";
import type { Movie, MoviePicture, PersonLite } from "@/types/movie";
import GenrePicker from "./GenrePicker";
import PersonPicker from "./PersonPicker";

export interface MoviePayload {
  title: string;
  released: number;
  tagline: string | null;
  imdb_rating: number | null;
  pictures: { url: string; is_main: boolean }[];
  cast: { person_id: string; roles: string[] }[];
  directors: string[];
  producers: string[];
  writers: string[];
  genre_ids: string[];
  trailer_url: string | null;
}

type CastRow = { person: PersonLite; roles: string };

function PeopleField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: PersonLite[];
  onChange: (v: PersonLite[]) => void;
}) {
  return (
    <section className={`${panelCls} space-y-3`}>
      <h3 className="font-medium">{label}</h3>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-full bg-stone-100 py-1 pl-3 pr-1 text-sm dark:bg-stone-800"
            >
              {p.name}
              <button
                type="button"
                aria-label={`${p.name}-г хасах`}
                className="rounded-full px-2 text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-700"
                onClick={() => onChange(value.filter((x) => x.id !== p.id))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <PersonPicker
        excludeIds={value.map((v) => v.id)}
        onPick={(p) => onChange([...value, p])}
      />
    </section>
  );
}

export default function MovieForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Movie;
  submitLabel: string;
  onSubmit: (p: MoviePayload) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [released, setReleased] = useState(
    initial ? String(initial.released) : "",
  );
  const [trailer, setTrailer] = useState(initial?.trailer_url ?? "");
  const [tagline, setTagline] = useState(initial?.tagline ?? "");
  const [imdb, setImdb] = useState(
    initial?.imdb_rating != null ? String(initial.imdb_rating) : "",
  );
  const [pictures, setPictures] = useState<MoviePicture[]>(
    initial?.pictures ?? [],
  );
  const [cast, setCast] = useState<CastRow[]>(
    initial?.cast.map((c) => ({ person: c, roles: c.roles.join(", ") })) ?? [],
  );
  const [directors, setDirectors] = useState<PersonLite[]>(
    initial?.directors ?? [],
  );
  const [producers, setProducers] = useState<PersonLite[]>(
    initial?.producers ?? [],
  );
  const [writers, setWriters] = useState<PersonLite[]>(initial?.writers ?? []);
  const [genreIds, setGenreIds] = useState<string[]>(
    initial?.genres?.map((g) => g.id) ?? [],
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const setPic = (i: number, patch: Partial<MoviePicture>) =>
    setPictures(pictures.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  const makeMain = (i: number) =>
    setPictures(pictures.map((p, idx) => ({ ...p, is_main: idx === i })));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const pics = pictures.filter((p) => p.url.trim());
    setBusy(true);
    try {
      await onSubmit({
        title,
        released: Number(released),
        tagline: tagline || null,
        imdb_rating: imdb === "" ? null : Number(imdb),
        pictures: pics.map((p) => ({ url: p.url.trim(), is_main: p.is_main })),
        cast: cast.map((c) => ({
          person_id: c.person.id,
          roles: c.roles
            .split(",")
            .map((r) => r.trim())
            .filter(Boolean),
        })),
        directors: directors.map((d) => d.id),
        producers: producers.map((d) => d.id),
        writers: writers.map((d) => d.id),
        genre_ids: genreIds,
        trailer_url: trailer.trim() || null,
      });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className={`${panelCls} grid gap-4 sm:grid-cols-2`}>
        <div className="sm:col-span-2">
          <label className={labelCls} htmlFor="t">
            Киноны нэр
          </label>
          <input
            id="t"
            className={inputCls}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="r">
            Нээлт хийсэн он
          </label>
          <input
            id="r"
            type="number"
            className={inputCls}
            value={released}
            onChange={(e) => setReleased(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="i">
            IMDb rating (0–10)
          </label>
          <input
            id="i"
            type="number"
            step="0.1"
            min={0}
            max={10}
            className={inputCls}
            value={imdb}
            onChange={(e) => setImdb(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls} htmlFor="tg">
            Tagline
          </label>
          <input
            id="tg"
            className={inputCls}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls} htmlFor="tr">
            Trailer (YouTube холбоос)
          </label>
          <input
            id="tr"
            className={inputCls}
            placeholder="https://www.youtube.com/watch?v=..."
            value={trailer}
            onChange={(e) => setTrailer(e.target.value)}
          />
        </div>
      </section>

      <section className={`${panelCls} space-y-3`}>
        <h3 className="font-medium">Зургууд</h3>
        <p className="text-sm text-stone-500">
          Google болон бусад сайтаас авсан зургийн холбоосыг (URL) буулгана.
          Нэгийг нь үндсэн зураг болгоно.
        </p>
        {pictures.map((p, i) => (
          <div key={i} className="flex items-center gap-3">
            {p.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.url}
                alt=""
                className="h-14 w-10 shrink-0 rounded object-cover"
              />
            )}
            <input
              className={inputCls}
              placeholder="https://…"
              value={p.url}
              onChange={(e) => setPic(i, { url: e.target.value })}
            />
            <label className="flex shrink-0 items-center gap-1 text-sm">
              <input
                type="radio"
                name="main-picture"
                checked={p.is_main}
                onChange={() => makeMain(i)}
              />
              Үндсэн
            </label>
            <button
              type="button"
              className={btnGhostCls}
              onClick={() =>
                setPictures(pictures.filter((_, idx) => idx !== i))
              }
            >
              Хасах
            </button>
          </div>
        ))}
        <button
          type="button"
          className={btnGhostCls}
          onClick={() =>
            setPictures([
              ...pictures,
              { url: "", is_main: pictures.length === 0 },
            ])
          }
        >
          Зураг нэмэх
        </button>
      </section>
      <section className={`${panelCls} space-y-3`}>
        <h3 className="font-medium">Төрөл</h3>
        <GenrePicker value={genreIds} onChange={setGenreIds} />
      </section>
      <section className={`${panelCls} space-y-3`}>
        <h3 className="font-medium">Жүжигчид ба тоглосон дүр</h3>
        {cast.map((c, i) => (
          <div key={c.person.id} className="flex items-center gap-3">
            <span className="w-48 shrink-0 truncate text-sm font-medium">
              {c.person.name}
            </span>
            <input
              className={inputCls}
              placeholder="Дүрийн нэр (олон бол таслалаар)"
              value={c.roles}
              onChange={(e) =>
                setCast(
                  cast.map((x, idx) =>
                    idx === i ? { ...x, roles: e.target.value } : x,
                  ),
                )
              }
            />
            <button
              type="button"
              className={btnGhostCls}
              onClick={() => setCast(cast.filter((_, idx) => idx !== i))}
            >
              Хасах
            </button>
          </div>
        ))}
        <PersonPicker
          placeholder="Жүжигчний нэрээр хайж нэмэх"
          excludeIds={cast.map((c) => c.person.id)}
          onPick={(p) => setCast([...cast, { person: p, roles: "" }])}
        />
      </section>

      <PeopleField
        label="Найруулагч"
        value={directors}
        onChange={setDirectors}
      />
      <PeopleField label="Продюсер" value={producers} onChange={setProducers} />
      <PeopleField label="Зохиолч" value={writers} onChange={setWriters} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className={btnCls} disabled={busy}>
        {submitLabel}
      </button>
    </form>
  );
}
