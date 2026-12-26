import { useId } from "react"
import { cn } from "../../utils"

/** Reusable accessible form field with hint placed above the control and deferred error message. */
export default function FormField({
  label,
  hint,
  error,
  required = false,
  id: providedId,
  className,
  children,
}) {
  const generatedId = useId()
  const fieldId = providedId || generatedId
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="text-sm font-semibold text-ink">
        {label}
        {required ? (
          <span className="ml-1 text-accent" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {hint ? (
        <span id={hintId} className="text-xs text-muted">
          {hint}
        </span>
      ) : null}
      {children({ id: fieldId, describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} className="text-xs font-medium text-rose-600">
          <span role="img" aria-label="Error">
            ⚠
          </span>{" "}
          {error}
        </p>
      ) : null}
    </div>
  )
}
