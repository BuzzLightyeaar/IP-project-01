"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/movie/AuthContext";
import { api } from "@/lib/movie/api";
import { btnCls, inputCls, labelCls, panelCls } from "@/lib/movie/ui";

export default function LoginPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/auth/login", { method: "POST", json: { identifier, password } });
      await refresh();
      router.push("/movie");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${panelCls} mx-auto max-w-sm space-y-4`}>
      <h1 className="text-xl font-semibold">Нэвтрэх</h1>
      <div>
        <label className={labelCls} htmlFor="id">Нэвтрэх нэр эсвэл email</label>
        <input id="id" className={inputCls} value={identifier} onChange={(e) => setIdentifier(e.target.value)} required autoFocus />
      </div>
      <div>
        <label className={labelCls} htmlFor="pw">Нууц үг</label>
        <input id="pw" type="password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className={`${btnCls} w-full`} disabled={busy}>Нэвтрэх</button>
      <div className="flex justify-between text-sm">
        <Link href="/movie/forgot-password" className="text-amber-700 hover:underline">Нууц үгээ мартсан уу?</Link>
        <Link href="/movie/register" className="text-amber-700 hover:underline">Бүртгүүлэх</Link>
      </div>
    </form>
  );
}
