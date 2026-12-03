"use client";

import { useState } from "react";

type Props = {
  value: number;
  onChange: (n: number) => void;
  max?: number;
};

export default function StarRating({ value, onChange, max = 10 }: Props) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className="flex gap-0.5"
        role="radiogroup"
        aria-label="Үнэлгээ"
        onMouseLeave={() => setHover(0)}
      >
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
          const on = n <= shown;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} од`}
              onMouseEnter={() => setHover(n)}
              onFocus={() => setHover(n)}
              onBlur={() => setHover(0)}
              onClick={() => onChange(n)}
              className="rounded p-0.5 transition-transform hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-7 w-7 transition-colors ${
                  on
                    ? "fill-amber-400 stroke-amber-500"
                    : "fill-transparent stroke-stone-400 dark:stroke-stone-600"
                }`}
                strokeWidth={1.5}
                strokeLinejoin="round"
              >
                <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8L12 2.5z" />
              </svg>
            </button>
          );
        })}
      </div>
      <span className="min-w-12 text-sm font-semibold text-amber-600 dark:text-amber-400">
        {shown ? `${shown}/${max}` : "—"}
      </span>
    </div>
  );
}
