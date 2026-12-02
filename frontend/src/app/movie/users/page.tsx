"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import Pagination from "@/components/movie/Pagination";
import { api } from "@/lib/movie/api";
import { btnDangerCls, btnGhostCls, inputCls, panelCls } from "@/lib/movie/ui";
import type { Paged, User } from "@/types/movie";

const PAGE_SIZE = 20;

export default function UsersPage() {
  const { user: me, isAdmin, loading } = useAuth();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [data, setData] = useState<Paged<User>>({
    items: [],
    total: 0,
    page: 1,
    page_size: PAGE_SIZE,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;
    const t = setTimeout(() => {
      api<Paged<User>>(
        `/users?q=${encodeURIComponent(q)}&page=${page}&page_size=${PAGE_SIZE}`,
      )
        .then((d) => {
          setData(d);
          setError("");
        })
        .catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(t);
  }, [isAdmin, q, page, version]);

  if (loading) return <p className="text-stone-500">Ачаалж байна…</p>;
  if (!isAdmin) return <p>Энэ хуудсыг зөвхөн admin эрхтэй хэрэглэгч үзнэ.</p>;

  async function toggle(u: User) {
    setError("");
    try {
      await api(`/users/${u.id}/roles/admin`, {
        method: u.roles.includes("admin") ? "DELETE" : "POST",
      });
      setVersion((v) => v + 1);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className={panelCls}>
      <h1 className="mb-4 text-xl font-semibold">Хэрэглэгчид ({data.total})</h1>
      <input
        className={`${inputCls} mb-4 w-72`}
        placeholder="Нэр, нэвтрэх нэр, email-ээр хайх"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
      />
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-stone-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Харагдах нэр</th>
              <th className="py-2 pr-4 font-medium">Нэвтрэх нэр</th>
              <th className="py-2 pr-4 font-medium">Email</th>
              <th className="py-2 pr-4 font-medium">Овог нэр</th>
              <th className="py-2 pr-4 font-medium">Төрсөн өдөр</th>
              <th className="py-2 pr-4 font-medium">Эрх</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {data.items.map((u) => {
              const admin = u.roles.includes("admin");
              return (
                <tr
                  key={u.id}
                  className="border-t border-stone-200 dark:border-stone-800"
                >
                  <td className="py-2 pr-4">{u.display_name}</td>
                  <td className="py-2 pr-4">{u.username}</td>
                  <td className="py-2 pr-4">{u.email}</td>
                  <td className="py-2 pr-4">
                    {u.last_name} {u.first_name}
                  </td>
                  <td className="py-2 pr-4">{u.birthday ?? "—"}</td>
                  <td className="py-2 pr-4">{u.roles.join(", ")}</td>
                  <td className="py-2 text-right">
                    {u.id !== me?.id && (
                      <button
                        className={admin ? btnDangerCls : btnGhostCls}
                        onClick={() => toggle(u)}
                      >
                        {admin ? "Admin эрх хураах" : "Admin эрх өгөх"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {data.items.length === 0 && (
        <p className="mt-3 text-stone-500">Хэрэглэгч олдсонгүй.</p>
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
