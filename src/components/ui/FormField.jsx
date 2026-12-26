import { useId } from "react"
import { cn } from "../../utils"

/**
 * Label, control, then one line of help. The help sits under the control (and gives way to the
 * error message) so that controls in the same row always line up.
 */
export default function FormField({ label, hint, error, required = false, optional = false, id: providedId, className, children }) {
  const generatedId = useId()
  const fieldId = providedId || generatedId
  const noteId = hint || error ? `${fieldId}-note` : undefined

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <label htmlFor={fieldId} className="mb-2 text-[15px] leading-5 font-semibold text-ink">
        {label}
        {required ? <span className="sr-only"> (required)</span> : null}
        {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
      </label>
      {children({ id: fieldId, describedBy: noteId, invalid: Boolean(error) })}
      {error ? (
        <p id={noteId} role="alert" className="mt-1.5 text-sm font-medium text-[#b3123f]">
          {error}
        </p>
      ) : hint ? (
        <p id={noteId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
