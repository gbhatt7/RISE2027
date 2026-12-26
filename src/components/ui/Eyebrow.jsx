import { cn } from "../../utils"

/** Editorial monospace eyebrow label with leading violet accent rule. */
export default function Eyebrow({ children, className }) {
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 font-mono text-xs font-medium tracking-[0.14em] text-accent uppercase sm:text-[13px]",
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-5 shrink-0 bg-accent" />
      <span>{children}</span>
    </p>
  )
}
