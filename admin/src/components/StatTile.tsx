import { formatCompact } from "@/lib/mockData";

export type StatTileData = {
  key: string;
  label: string;
  value: number;
  format: "currency" | "number";
  // Pre-formatted display string, e.g. "NT$48.2K" — currency stats need
  // this since real order totals are NT$, not the mock data's USD.
  displayValue?: string;
  // Comparative trend vs. a prior period — omit when there isn't enough
  // history to make one meaningful (a brand-new store, a filtered view).
  deltaPct?: number;
  period?: string;
};

function ArrowUpIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </svg>
  );
}

export default function StatTile({ stat }: { stat: StatTileData }) {
  const hasDelta = stat.deltaPct !== undefined;
  const isUp = (stat.deltaPct ?? 0) >= 0;

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-background p-5 dark:border-ivory/10">
      <p className="font-grotesque text-sm text-charcoal/60 dark:text-ivory/60">
        {stat.label}
      </p>
      <p className="font-grotesque mt-2 text-[28px] font-semibold text-charcoal dark:text-ivory">
        {stat.displayValue ??
          (stat.format === "currency"
            ? formatCompact(stat.value, true)
            : formatCompact(stat.value, false))}
      </p>
      {hasDelta && (
        <div className="mt-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
              isUp
                ? "bg-green-50 text-green-700 dark:bg-green-400/10 dark:text-green-400"
                : "bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-400"
            }`}
          >
            {isUp ? <ArrowUpIcon /> : <ArrowDownIcon />}
            {Math.abs(stat.deltaPct!).toFixed(1)}%
          </span>
          {stat.period && (
            <span className="font-grotesque text-xs text-charcoal/40 dark:text-ivory/40">
              {stat.period}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
