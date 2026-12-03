"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import PersonForm from "@/components/movie/PersonForm";
import { api } from "@/lib/movie/api";
import { btnGhostCls, panelCls } from "@/lib/movie/ui";
import { fmtBorn } from "@/lib/movie/utils";
import type { PersonDetail } from "@/types/movie";

type Film = { id: string; title: string; released: number; roles?: string[] };

function Section({ title, films }: { title: string; films: Film[] }) {
  if (films.length === 0) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 font-semibold">{title}</h2>
      <ul className="space-y-1 text-sm">
        {[...films]
          .sort((a, b) => b.released - a.released)
          .map((m) => (
            <li key={m.id}>
              <Link href={`/movie/${m.id}`} className="hover:text-amber-600">
                {m.title} ({m.released})
              </Link>
              {m.roles && m.roles.length > 0 && (
                <span className="text-stone-500"> — {m.roles.join(", ")}</span>
              )}
            </li>
          ))}
      </ul>
    </section>
  );
}

export default function PersonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const [p, setP] = useState<PersonDetail | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<PersonDetail>(`/persons/${id}`)
      .then(setP)
      .catch((e) => setError(e.message));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!p) return <p className="text-stone-500">Ачаалж байна…</p>;

  return (
    <div className={`${panelCls} max-w-2xl`}>
      <div className="flex gap-5">
        <div className="h-40 w-32 shrink-0 overflow-hidden rounded bg-stone-200 dark:bg-stone-800">
          {p.picture_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.picture_url}
              alt={p.name}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-semibold">{p.name}</h1>
          <p className="mt-1 text-stone-500">Төрсөн: {fmtBorn(p)}</p>
          {isAdmin && (
            <button
              className={`${btnGhostCls} mt-4`}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? "Болих" : "Засах"}
            </button>
          )}
        </div>
      </div>
      {editing && (
        <div className="mt-6 border-t border-stone-200 pt-4 dark:border-stone-800">
          <PersonForm
            initial={p}
            onSubmit={async (body) => {
              await api(`/persons/${id}`, { method: "PUT", json: body });
              setEditing(false);
              load();
            }}
          />
        </div>
      )}
      <Section title="Тоглосон кино" films={p.acted} />
      <Section title="Найруулсан" films={p.directed} />
      <Section title="Продюсер" films={p.produced} />
      <Section title="Зохиол бичсэн" films={p.wrote} />
    </div>
  );
}
