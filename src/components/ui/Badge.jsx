import { cn } from "../../utils"

const VARIANTS = {
  blue: "rounded-md border border-[#d4c6e8] bg-[#f2ecfa] px-2.5 py-1 text-xs font-medium text-accent",
  pill: "rounded-full border border-[#d4c6e8] bg-[#f2ecfa] px-3 py-1 font-mono text-xs font-medium text-accent",
  subtle: "inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3 py-1 text-xs text-muted",
}

/** Reusable tag/badge/pill component. */
export default function Badge({ variant = "blue", className, children }) {
  return <span className={cn("inline-block", VARIANTS[variant], className)}>{children}</span>
}
