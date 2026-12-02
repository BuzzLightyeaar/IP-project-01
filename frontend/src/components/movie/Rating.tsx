export function RatingBadge({ label, value }: { label: string; value: number | null | undefined }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 text-sm">
      <span className="text-stone-500">{label}</span>
      <span className="font-semibold text-amber-600">{value != null ? value.toFixed(1) : "—"}</span>
    </span>
  );
}
