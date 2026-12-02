function ChevronLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 6 9 12 15 18" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 6 15 12 9 18" />
    </svg>
  );
}

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  itemLabel = "items",
  onPageChange,
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}) {
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="font-grotesque flex flex-col items-center justify-between gap-3 border-t border-charcoal/10 px-6 py-4 text-sm sm:flex-row dark:border-ivory/10">
      <p className="text-charcoal/50 dark:text-ivory/50">
        Showing {start}–{end} of {totalItems} {itemLabel}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
        >
          <ChevronLeftIcon />
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onPageChange(n)}
            aria-current={n === page ? "page" : undefined}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
              n === page
                ? "bg-[#225355] text-ivory"
                : "text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
            }`}
          >
            {n}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-charcoal/60 transition-colors hover:bg-charcoal/5 hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent dark:text-ivory/60 dark:hover:bg-ivory/5 dark:hover:text-ivory"
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}
