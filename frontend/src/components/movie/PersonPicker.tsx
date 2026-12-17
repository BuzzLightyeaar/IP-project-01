"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/movie/api";
import { btnGhostCls, inputCls } from "@/lib/movie/ui";
import { fmtBorn } from "@/lib/movie/utils";
import type { PersonLite } from "@/types/movie";
import PersonForm from "./PersonForm";
import PersonThumb from "./PersonThumb";

type Paged<T> = { items: T[]; total: number; page: number; page_size: number };

/** Бүртгэлтэй хүмүүсээс хайж сонгоно. Байхгүй бол шууд шинээр бүртгэнэ. */
export default function PersonPicker({
  placeholder = "Нэрээр хайж сонгох",
  excludeIds = [],
  onPick,
}: {
  placeholder?: string;
  excludeIds?: string[];
  onPick: (p: PersonLite) => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<PersonLite[]>([]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      api<Paged<PersonLite>>(`/persons?q=${encodeURIComponent(q)}&page_size=8`)
        .then((res) => setResults(Array.isArray(res) ? res : (res.items ?? [])))
        .catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const shown = results.filter((r) => !excludeIds.includes(r.id));

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          className={inputCls}
          placeholder={placeholder}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button
          type="button"
          className={`${btnGhostCls} shrink-0`}
          onClick={() => setCreating((v) => !v)}
        >
          {creating ? "Хаах" : "Шинээр бүртгэх"}
        </button>
      </div>

      {q.trim() && shown.length > 0 && (
        <ul className="divide-y divide-stone-200 rounded-md border border-stone-200 dark:divide-stone-800 dark:border-stone-800">
          {shown.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-stone-100 dark:hover:bg-stone-800"
                onClick={() => {
                  onPick(p);
                  setQ("");
                }}
              >
                <PersonThumb p={p} size={32} />
                <span className="text-sm">{p.name}</span>
                <span className="ml-auto text-xs text-stone-500">
                  {fmtBorn(p)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.trim() && shown.length === 0 && !creating && (
        <p className="text-sm text-stone-500">
          Олдсонгүй. «Шинээр бүртгэх» товчоор нэмнэ үү.
        </p>
      )}

      {creating && (
        <div className="rounded-md border border-stone-200 p-3 dark:border-stone-800">
          <PersonForm
            submitLabel="Бүртгээд нэмэх"
            initial={{ id: "", name: q }}
            onSubmit={async (body) => {
              const created = await api<PersonLite>("/persons", {
                method: "POST",
                json: body,
              });
              onPick(created);
              setCreating(false);
              setQ("");
            }}
          />
        </div>
      )}
    </div>
  );
}
