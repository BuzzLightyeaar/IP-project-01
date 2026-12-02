"use client";

import { btnGhostCls } from "@/lib/movie/ui";

type Props = {
  page: number;
  pageSize: number;
  total: number;
  onChange: (p: number) => void;
};

export default function Pagination({ page, pageSize, total, onChange }: Props) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize) return null;

  const nums: number[] = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++)
    nums.push(i);

  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
      <button
        className={btnGhostCls}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        ‹ Өмнөх
      </button>
      {nums[0] > 1 && (
        <>
          <button className={btnGhostCls} onClick={() => onChange(1)}>
            1
          </button>
          {nums[0] > 2 && <span className="text-stone-500">…</span>}
        </>
      )}
      {nums.map((n) => (
        <button
          key={n}
          className={btnGhostCls}
          aria-current={n === page ? "page" : undefined}
          style={
            n === page
              ? { fontWeight: 700, textDecoration: "underline" }
              : undefined
          }
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}
      {nums[nums.length - 1] < pages && (
        <>
          {nums[nums.length - 1] < pages - 1 && (
            <span className="text-stone-500">…</span>
          )}
          <button className={btnGhostCls} onClick={() => onChange(pages)}>
            {pages}
          </button>
        </>
      )}
      <button
        className={btnGhostCls}
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Дараах ›
      </button>
      <span className="ml-2 text-stone-500">Нийт {total}</span>
    </nav>
  );
}
