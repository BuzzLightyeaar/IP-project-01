"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import Avatar from "./Avatar";

export default function MovieHeader() {
  const { user, isAdmin, loading, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const nav = "text-sm text-stone-300 hover:text-white";

  return (
    <header className="border-b border-stone-800 bg-stone-950">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <nav className="flex items-center gap-6">
          <Link href="/movie" className="text-lg font-semibold tracking-tight text-amber-400">
            Кино сан
          </Link>
          <Link href="/movie" className={nav}>Кино</Link>
          <Link href="/movie/persons" className={nav}>Жүжигчид</Link>
          {isAdmin && <Link href="/movie/users" className={nav}>Хэрэглэгчид</Link>}
        </nav>

        <div ref={box} className="relative">
          {loading ? null : user ? (
            <>
              <button
                onClick={() => setOpen((v) => !v)}
                aria-label="Профайл цэс"
                aria-expanded={open}
                className="flex items-center gap-2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                <span className="hidden text-sm text-stone-200 sm:block">{user.display_name}</span>
                <Avatar user={user} />
              </button>
              {open && (
                <div className="absolute right-0 z-20 mt-2 w-64 rounded-md border border-stone-200 bg-white p-4 text-sm text-stone-900 shadow-lg dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
                  <div className="flex items-center gap-3">
                    <Avatar user={user} size={44} />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{user.display_name}</p>
                      <p className="truncate text-stone-500">{user.email}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-stone-500">
                    {user.last_name} {user.first_name} · {user.roles.join(", ")}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Link
                      href="/movie/profile"
                      onClick={() => setOpen(false)}
                      className="flex-1 rounded-md border border-stone-300 px-3 py-1.5 text-center hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                    >
                      Профайл
                    </Link>
                    <button
                      onClick={async () => {
                        await logout();
                        setOpen(false);
                        router.push("/movie");
                      }}
                      className="flex-1 rounded-md border border-stone-300 px-3 py-1.5 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
                    >
                      Гарах
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/movie/login" className={nav}>Нэвтрэх</Link>
              <Link
                href="/movie/register"
                className="rounded-md bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
              >
                Бүртгүүлэх
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
