import { cn } from "../../utils"

/** Responsive semantic data table with keyboard-scrollable region and container-query mobile card fallback. */
export default function DataTable({ caption, captionId, columns, rows, emptyMessage = "No records found.", keyField = "id" }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-rule bg-panel p-10 text-center text-sm text-muted">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="responsive-table-wrapper max-h-[65vh] overflow-auto rounded-2xl border border-rule bg-panel shadow-[0_8px_30px_rgba(29,23,38,0.05)] focus-visible:outline-2 focus-visible:outline-accent"
    >
      <table className="responsive-table w-full border-collapse text-left text-sm">
        <caption id={captionId} className="sr-only">
          {caption}
        </caption>
        <thead className="sticky top-0 z-10 border-b border-rule bg-[#eee9f3]/95 backdrop-blur">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  "px-4 py-3.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-muted uppercase",
                  col.headerClassName,
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule/70">
          {rows.map((row) => (
            <tr key={row[keyField]} className="transition hover:bg-[#f6f1fb]">
              {columns.map((col, idx) =>
                idx === 0 ? (
                  <th
                    key={col.key}
                    scope="row"
                    data-label={col.label}
                    className={cn("px-4 py-3.5 font-semibold whitespace-nowrap text-ink", col.cellClassName)}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </th>
                ) : (
                  <td key={col.key} data-label={col.label} className={cn("px-4 py-3.5 text-ink", col.cellClassName)}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
