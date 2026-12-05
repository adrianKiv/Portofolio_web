import React from "react";
import { usePrefs } from "../i18n/PrefsProvider.jsx";

export default function Pagination({
  page,
  totalPages,
  totalRows,
  limit,
  loading,
  onPageChange,
}) {
  const { t } = usePrefs();

  if (totalRows <= limit || totalPages <= 1) return null;

  const visiblePages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= totalPages)
    .sort((first, second) => first - second);
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalRows);
  const buttonClass =
    "grid h-10 min-w-10 place-items-center rounded-lg border px-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      className="mt-8 flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between"
      aria-label={t("pagination.label")}
    >
      <p className="text-xs font-medium text-dim" aria-live="polite">
        {t("pagination.showing")} <span className="text-fg-soft">{start}–{end}</span>{" "}
        {t("pagination.of")} <span className="text-fg-soft">{totalRows}</span>{" "}
        {t("pagination.entries")}
        {loading && <span className="ml-2 text-accent">{`• ${t("pagination.loading")}`}</span>}
      </p>
      <div className="flex items-center gap-2 self-start sm:self-auto">
        <button
          type="button"
          className={`${buttonClass} border-line bg-tint text-fg-soft hover:border-blue-400/35 hover:bg-blue-500/10 hover:text-fg`}
          onClick={() => onPageChange(page - 1)}
          disabled={loading || page <= 1}
          aria-label={t("pagination.previous")}
        >
          ‹
        </button>
        {visiblePages.map((pageNumber, index) => (
          <React.Fragment key={pageNumber}>
            {index > 0 && visiblePages[index - 1] < pageNumber - 1 && (
              <span className="px-1 text-dim" aria-hidden="true">
                …
              </span>
            )}
            <button
              type="button"
              className={`${buttonClass} ${
                pageNumber === page
                  ? "border-blue-400/50 bg-blue-500/15 text-accent-text shadow-[0_0_20px_rgba(59,130,246,.12)]"
                  : "border-line bg-tint text-muted hover:border-blue-400/35 hover:bg-blue-500/10 hover:text-fg"
              }`}
              onClick={() => onPageChange(pageNumber)}
              disabled={loading}
              aria-current={pageNumber === page ? "page" : undefined}
              aria-label={`${t("pagination.page")} ${pageNumber}`}
            >
              {pageNumber}
            </button>
          </React.Fragment>
        ))}
        <button
          type="button"
          className={`${buttonClass} border-line bg-tint text-fg-soft hover:border-blue-400/35 hover:bg-blue-500/10 hover:text-fg`}
          onClick={() => onPageChange(page + 1)}
          disabled={loading || page >= totalPages}
          aria-label={t("pagination.next")}
        >
          ›
        </button>
      </div>
    </nav>
  );
}
