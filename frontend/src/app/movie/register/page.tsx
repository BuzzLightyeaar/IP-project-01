"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import { api } from "@/lib/movie/api";
import { btnCls, inputCls, labelCls, panelCls } from "@/lib/movie/ui";

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [f, setF] = useState({
    username: "", email: "", password: "", display_name: "",
    last_name: "", first_name: "", birthday: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/auth/register", { method: "POST", json: { ...f, birthday: f.birthday || null } });
      await refresh();
      router.push("/movie");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const field = (k: keyof typeof f, label: string, type = "text", required = true) => (
    <div>
      <label className={labelCls} htmlFor={k}>{label}</label>
      <input id={k} type={type} className={inputCls} value={f[k]} onChange={set(k)} required={required} />
    </div>
  );

  return (
    <form onSubmit={submit} className={`${panelCls} mx-auto max-w-lg space-y-4`}>
      <h1 className="text-xl font-semibold">Бүртгүүлэх</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("username", "Нэвтрэх нэр")}
        {field("email", "Email", "email")}
        {field("last_name", "Овог")}
        {field("first_name", "Нэр")}
        {field("display_name", "Харагдах нэр")}
        {field("birthday", "Төрсөн өдөр", "date", false)}
      </div>
      {field("password", "Нууц үг", "password")}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className={`${btnCls} w-full`} disabled={busy}>Бүртгүүлэх</button>
      <p className="text-sm">Бүртгэлтэй юу? <Link href="/movie/login" className="text-amber-700 hover:underline">Нэвтрэх</Link></p>
    </form>
  );
}
