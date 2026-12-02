"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/movie/api";
import { btnCls, inputCls, labelCls, panelCls } from "@/lib/movie/ui";

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await api("/auth/forgot-password", {
        method: "POST",
        json: { username, email, new_password: newPassword },
      });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (done)
    return (
      <div className={`${panelCls} mx-auto max-w-sm space-y-3`}>
        <p>Нууц үг шинэчлэгдлээ.</p>
        <Link href="/movie/login" className={btnCls}>Нэвтрэх</Link>
      </div>
    );

  return (
    <form onSubmit={submit} className={`${panelCls} mx-auto max-w-sm space-y-4`}>
      <h1 className="text-xl font-semibold">Нууц үг сэргээх</h1>
      <div>
        <label className={labelCls} htmlFor="u">Нэвтрэх нэр</label>
        <input id="u" className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div>
        <label className={labelCls} htmlFor="e">Email</label>
        <input id="e" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div>
        <label className={labelCls} htmlFor="p">Шинэ нууц үг</label>
        <input id="p" type="password" minLength={4} className={inputCls} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className={`${btnCls} w-full`}>Нууц үг шинэчлэх</button>
    </form>
  );
}
