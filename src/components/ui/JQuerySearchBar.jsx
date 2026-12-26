import { useEffect, useRef } from "react"
import $ from "jquery"

/**
 * Search bar powered by jQuery input handling and `$.grep` filtering over cached/fetched records.
 */
export default function JQuerySearchBar({
  records,
  value,
  onQueryChange,
  onFilterResults,
  placeholder = "Search records...",
  ariaLabel = "Search records",
}) {
  const inputRef = useRef(null)
  const recordsRef = useRef(records)
  const onQueryChangeRef = useRef(onQueryChange)
  const onFilterResultsRef = useRef(onFilterResults)

  useEffect(() => {
    recordsRef.current = records
    onQueryChangeRef.current = onQueryChange
    onFilterResultsRef.current = onFilterResults
  }, [records, onQueryChange, onFilterResults])

  useEffect(() => {
    const inputEl = inputRef.current
    if (!inputEl) return undefined

    const $input = $(inputEl)
    const runSearch = () => {
      const raw = String($input.val() || "")
      const needle = raw.trim().toLowerCase()
      onQueryChangeRef.current(raw)

      const matched = !needle
        ? recordsRef.current
        : $.grep(recordsRef.current, (item) => {
            const confirmed =
              item.paymentConfirmed !== undefined ? Boolean(item.paymentConfirmed) : item.paymentStatus === "paid"
            const haystack = [
              item.registrationId,
              item.name,
              item.email,
              item.mobile,
              item.designation,
              item.degree,
              item.specialization,
              item.organization,
              item.role,
              item.transactionId,
              confirmed ? "paid confirmed" : "unpaid pending",
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase()
            return haystack.includes(needle)
          })

      onFilterResultsRef.current(matched)
    }

    $input.on("input.riseSearch keyup.riseSearch search.riseSearch", runSearch)
    return () => {
      $input.off(".riseSearch")
    }
  }, [])

  useEffect(() => {
    const inputEl = inputRef.current
    if (!inputEl) return
    const $input = $(inputEl)
    const needle = String($input.val() || "")
      .trim()
      .toLowerCase()
    const matched = !needle
      ? records
      : $.grep(records, (item) => {
          const confirmed =
            item.paymentConfirmed !== undefined ? Boolean(item.paymentConfirmed) : item.paymentStatus === "paid"
          const haystack = [
            item.registrationId,
            item.name,
            item.email,
            item.mobile,
            item.designation,
            item.degree,
            item.specialization,
            item.organization,
            item.role,
            item.transactionId,
            confirmed ? "paid confirmed" : "unpaid pending",
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
          return haystack.includes(needle)
        })
    onFilterResultsRef.current(matched)
  }, [records])

  const handleClear = () => {
    if (!inputRef.current) return
    $(inputRef.current).val("").trigger("input")
  }

  return (
    <div className="relative flex-1">
      <label className="block">
        <span className="sr-only">{ariaLabel}</span>
        <input
          ref={inputRef}
          type="search"
          defaultValue={value}
          placeholder={placeholder}
          className="form-control pr-16"
        />
      </label>
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-semibold text-muted hover:text-ink"
        >
          Clear
        </button>
      ) : null}
    </div>
  )
}
