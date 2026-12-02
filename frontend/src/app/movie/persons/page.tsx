"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import Pagination from "@/components/movie/Pagination";
import PersonForm from "@/components/movie/PersonForm";
import PersonThumb from "@/components/movie/PersonThumb";
import { api } from "@/lib/movie/api";
import { btnCls, inputCls, panelCls } from "@/lib/movie/ui";
import { fmtBorn } from "@/lib/movie/utils";
import type { Paged, PersonLite } from "@/types/movie";

const PAGE_SIZE = 24;

export default function PersonsPage() {
  const { isAdmin } = useAuth();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<PersonLite>>({
    items: [],
    total: 0,
    page: 1,
    page_size: PAGE_SIZE,
  });
  const [adding, setAdding] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      api<Paged<PersonLite>>(
        `/persons?q=${encodeURIComponent(q)}&page=${page}&page_size=${PAGE_SIZE}`,
      )
        .then(setData)
        .catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [q, page, version]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          Жүжигчид, найруулагчид ({data.total})
        </h1>
        <div className="flex gap-3">
          <input
            className={`${inputCls} w-64`}
            placeholder="Нэрээр хайх"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          {isAdmin && (
            <button className={btnCls} onClick={() => setAdding((v) => !v)}>
              {adding ? "Хаах" : "Хүн бүртгэх"}
            </button>
          )}
        </div>
      </div>
      {adding && (
        <div className={`${panelCls} mb-6 max-w-lg`}>
          <PersonForm
            submitLabel="Бүртгэх"
            onSubmit={async (body) => {
              await api("/persons", { method: "POST", json: body });
              setAdding(false);
              setVersion((v) => v + 1);
            }}
          />
        </div>
      )}
      <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((p) => (
          <li
            key={p.id}
            className="border-b border-stone-200 dark:border-stone-800"
          >
            <Link
              href={`/movie/persons/${p.id}`}
              className="flex items-center gap-3 py-3 hover:text-amber-600"
            >
              <PersonThumb p={p} />
              <span>
                <span className="block font-medium">{p.name}</span>
                <span className="text-sm text-stone-500">{fmtBorn(p)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {data.items.length === 0 && (
        <p className="text-stone-500">Хүн олдсонгүй.</p>
      )}
      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={data.total}
        onChange={setPage}
      />
    </div>
  );
}
