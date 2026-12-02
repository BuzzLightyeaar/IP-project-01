"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import Avatar from "@/components/movie/Avatar";
import { api } from "@/lib/movie/api";
import { btnCls, btnGhostCls, inputCls, labelCls, panelCls } from "@/lib/movie/ui";
import { fileToAvatar } from "@/lib/movie/utils";

export default function ProfilePage() {
  const { user, loading, refresh } = useAuth();
  const [f, setF] = useState({ display_name: "", first_name: "", last_name: "", birthday: "" });
  const [avatar, setAvatar] = useState<string | null>(null);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setF({
        display_name: user.display_name,
        first_name: user.first_name,
        last_name: user.last_name,
        birthday: user.birthday ?? "",
      });
      setAvatar(user.avatar_base64 ?? null);
    }
  }, [user]);

  if (loading) return <p className="text-stone-500">Ачаалж байна…</p>;
  if (!user) return <p>Профайл харахын тулд нэвтэрнэ үү.</p>;

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setAvatar(await fileToAvatar(file));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await api("/users/me", {
        method: "PUT",
        json: {
          ...f,
          birthday: f.birthday || null,
          avatar_base64: avatar ?? "",
          ...(newPw ? { current_password: curPw, new_password: newPw } : {}),
        },
      });
      setCurPw("");
      setNewPw("");
      await refresh();
      setMsg("Хадгаллаа");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={save} className={`${panelCls} mx-auto max-w-xl space-y-5`}>
      <h1 className="text-xl font-semibold">Миний профайл</h1>

      <div className="flex items-center gap-4">
        <Avatar user={{ display_name: f.display_name || user.display_name, avatar_base64: avatar }} size={72} />
        <div className="space-x-2">
          <label className={`${btnGhostCls} inline-block cursor-pointer`}>
            Зураг солих
            <input type="file" accept="image/*" className="sr-only" onChange={pick} />
          </label>
          {avatar && (
            <button type="button" className={btnGhostCls} onClick={() => setAvatar(null)}>
              Зураг устгах
            </button>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm text-stone-500">
        <dt>Нэвтрэх нэр</dt><dd className="text-stone-900 dark:text-stone-100">{user.username}</dd>
        <dt>Email</dt><dd className="text-stone-900 dark:text-stone-100">{user.email}</dd>
        <dt>Эрх</dt><dd className="text-stone-900 dark:text-stone-100">{user.roles.join(", ")}</dd>
        <dt>Бүртгүүлсэн</dt><dd className="text-stone-900 dark:text-stone-100">{user.created_at.slice(0, 10)}</dd>
      </dl>

      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelCls} htmlFor="ln">Овог</label><input id="ln" className={inputCls} value={f.last_name} onChange={set("last_name")} required /></div>
        <div><label className={labelCls} htmlFor="fn">Нэр</label><input id="fn" className={inputCls} value={f.first_name} onChange={set("first_name")} required /></div>
        <div><label className={labelCls} htmlFor="dn">Харагдах нэр</label><input id="dn" className={inputCls} value={f.display_name} onChange={set("display_name")} required /></div>
        <div><label className={labelCls} htmlFor="bd">Төрсөн өдөр</label><input id="bd" type="date" className={inputCls} value={f.birthday} onChange={set("birthday")} /></div>
      </div>

      <fieldset className="space-y-3 border-t border-stone-200 pt-4 dark:border-stone-800">
        <legend className="text-sm font-medium">Нууц үг солих (заавал биш)</legend>
        <input type="password" placeholder="Одоогийн нууц үг" className={inputCls} value={curPw} onChange={(e) => setCurPw(e.target.value)} />
        <input type="password" placeholder="Шинэ нууц үг" minLength={4} className={inputCls} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
      </fieldset>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {msg && <p className="text-sm text-green-700">{msg}</p>}
      <button className={btnCls}>Хадгалах</button>
    </form>
  );
}
