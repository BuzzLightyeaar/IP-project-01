"use client";

import { useState } from "react";
import { btnCls, inputCls, labelCls } from "@/lib/movie/ui";
import type { PersonLite } from "@/types/movie";

export interface PersonPayload {
  name: string;
  born_date: string | null;
  born: number | null;
  picture_url: string | null;
}

/** <form> биш (MovieForm дотор ашиглагдах тул), onClick-ээр илгээнэ. */
export default function PersonForm({
  initial,
  submitLabel = "Хадгалах",
  onSubmit,
}: {
  initial?: PersonLite;
  submitLabel?: string;
  onSubmit: (p: PersonPayload) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [bornDate, setBornDate] = useState(initial?.born_date ?? "");
  const [bornYear, setBornYear] = useState(initial?.born ? String(initial.born) : "");
  const [pic, setPic] = useState(initial?.picture_url ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function go() {
    if (!name.trim()) return setError("Нэр оруулна уу");
    setBusy(true);
    setError("");
    try {
      await onSubmit({
        name,
        born_date: bornDate || null,
        born: !bornDate && bornYear ? Number(bornYear) : null,
        picture_url: pic || null,
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <label className={labelCls}>Нэр</label>
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Төрсөн өдөр</label>
          <input type="date" className={inputCls} value={bornDate} onChange={(e) => setBornDate(e.target.value)} />
        </div>
        <div>
          <label className={labelCls}>Эсвэл зөвхөн төрсөн он</label>
          <input type="number" className={inputCls} value={bornYear} disabled={!!bornDate} onChange={(e) => setBornYear(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Зургийн холбоос (URL)</label>
        <input className={inputCls} placeholder="https://…" value={pic} onChange={(e) => setPic(e.target.value)} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="button" className={btnCls} disabled={busy} onClick={go}>
        {submitLabel}
      </button>
    </div>
  );
}
