import { useId } from "react"
import { cn } from "../../utils"

/** Fieldset of equal-width radio cards for a few exclusive choices. */
export default function RadioGroup({ legend, name, options, value, onChange, required = false }) {
  const groupId = useId()

  return (
    <fieldset className="min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 text-[15px] leading-5 font-semibold text-ink">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {options.map((option) => {
          const checked = value === option.value
          const optionId = `${groupId}-${option.value}`
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                "flex min-h-13 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                checked ? "border-ink bg-[#fff4d1] shadow-[inset_0_0_0_1px_#241c30]" : "border-[#b9b0c6] bg-panel hover:border-ink",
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
                className="size-[18px] shrink-0 accent-[#241c30] outline-none"
              />
              <span className="min-w-0">
                <span className="block leading-5 font-semibold text-ink">{option.label}</span>
                {option.description ? <span className="mt-0.5 block text-sm leading-5 text-muted">{option.description}</span> : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
