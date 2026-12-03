const STAR =
  "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8L12 2.5z";

function Star({ fill }: { fill: number }) {
  // fill: 0..1 (0 = хоосон, 1 = бүтэн шар)
  const pct = Math.max(0, Math.min(1, fill)) * 100;
  return (
    <span className="relative inline-block h-4 w-4">
      {/* хоосон од */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        strokeWidth={1.5}
        strokeLinejoin="round"
        className="absolute inset-0 h-4 w-4 fill-transparent stroke-stone-400 dark:stroke-stone-600"
      >
        <path d={STAR} />
      </svg>
      {/* шар од (fill хувиар тайрна) */}
      {pct > 0 && (
        <span
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${pct}%` }}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            strokeWidth={1.5}
            strokeLinejoin="round"
            className="h-4 w-4 max-w-none fill-amber-400 stroke-amber-500"
          >
            <path d={STAR} />
          </svg>
        </span>
      )}
    </span>
  );
}

export function RatingBadge({
  label,
  value,
  max = 10,
}: {
  label: string;
  value: number | null | undefined;
  max?: number;
}) {
  const has = value != null;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span className="text-stone-500">{label}</span>
      <span
        className="inline-flex gap-0.5"
        role="img"
        aria-label={has ? `${value.toFixed(1)}/${max}` : "Үнэлгээгүй"}
      >
        {Array.from({ length: max }, (_, i) => (
          <Star key={i} fill={has ? value - i : 0} />
        ))}
      </span>
      <span className="font-semibold text-amber-600 dark:text-amber-400">
        {has ? value.toFixed(1) : "—"}
      </span>
    </span>
  );
}
