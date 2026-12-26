import { Link } from "react-router-dom"
import { cn } from "../../utils"

const VARIANTS = {
  primary:
    "rounded-lg bg-ink px-6 py-3 text-center text-sm font-semibold text-white shadow-[0_8px_24px_rgba(29,23,38,0.16)] transition hover:-translate-y-0.5 hover:bg-accent sm:px-7 sm:text-[15px]",
  secondary:
    "rounded-lg border border-[#b9a9cd] bg-panel px-5 py-3 text-sm font-semibold text-ink transition hover:border-accent hover:bg-[#ede5f6]",
  ghost:
    "rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-[#ede5f6] hover:text-accent",
}

/** Reusable button/link control supporting native buttons, external links, and router links. */
export default function Button({ variant = "primary", href, to, className, children, ...props }) {
  const classes = cn("inline-flex min-h-11 items-center justify-center gap-2", VARIANTS[variant], className)

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}
