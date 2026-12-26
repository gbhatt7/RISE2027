import { cn } from "../../utils"

/** Small plain label above a heading. */
export default function Eyebrow({ children, className }) {
  return <p className={cn("text-[15px] text-muted", className)}>{children}</p>
}
