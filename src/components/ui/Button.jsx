import { Link } from "react-router-dom"
import { cn } from "../../utils"

const VARIANTS = {
  primary:
    "rounded-full border-2 border-ink bg-ink px-6 text-center font-semibold text-white transition hover:border-accent hover:bg-accent",
  secondary:
    "rounded-full border-2 border-ink bg-panel px-6 font-semibold text-ink transition hover:bg-ink hover:text-white",
  ghost:
    "rounded-full px-4 py-2 text-sm font-medium text-muted transition hover:bg-[#ede5f6] hover:text-accent",
}

/** Reusable button/link control supporting native buttons, external links, and router links. */
export default function Button({ variant = "primary", href, to, className, children, ...props }) {
  const classes = cn("inline-flex min-h-12 items-center justify-center gap-2", VARIANTS[variant], className)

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
