import { useId } from "react"
import { cn } from "../../utils"

/** Accessible fieldset + visible radio card selector for 2-5 mutually exclusive choices. */
export default function RadioGroup({ legend, name, options, value, onChange, required = false, columns = 3 }) {
  const groupId = useId()

  return (
    <fieldset className="flex flex-col gap-2.5 border-0 p-0">
      <legend className="mb-1 text-sm font-semibold text-ink">
        {legend}
        {required ? (
          <span className="ml-1 text-accent" aria-hidden="true">
            *
          </span>
        ) : null}
      </legend>
      <div
        className={cn(
          "grid gap-3",
          columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3",
        )}
      >
        {options.map((option) => {
          const checked = value === option.value
          const optionId = `${groupId}-${option.value}`
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                "flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-4 transition",
                checked
                  ? "border-accent bg-[#f2ecfa] text-ink shadow-[0_6px_18px_rgba(90,53,139,0.12)]"
                  : "border-rule bg-panel text-muted hover:border-[#b9a9cd] hover:bg-[#f9f6fc]",
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                required={required}
                onChange={() => onChange(option.value)}
                className="mt-1 h-4 w-4 shrink-0 accent-[#5a358b]"
              />
              <span className="flex flex-col">
                <span className="font-display text-sm font-bold text-ink">{option.label}</span>
                {option.description ? (
                  <span className="mt-0.5 text-xs text-muted">{option.description}</span>
                ) : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
