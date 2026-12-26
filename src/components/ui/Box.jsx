import { cn } from "../../utils"

const ACCENT_GRADIENTS = {
  blue: "from-blue-600 to-indigo-500",
  purple: "from-violet-600 to-purple-500",
  cyan: "from-cyan-600 to-sky-500",
  emerald: "from-emerald-600 to-teal-500",
  amber: "from-amber-500 to-orange-500",
  gray: "from-slate-600 to-slate-400",
  brand: "from-[#5a358b] to-blue-600",
}

const VARIANTS = {
  glass: "border border-rule bg-panel shadow-[0_6px_28px_rgba(29,23,38,0.04)]",
  elevated: "border border-rule bg-panel shadow-[0_10px_36px_rgba(29,23,38,0.06)]",
  subtle: "border border-rule bg-[#eee8f4]/70",
  countdown: "border border-rule bg-panel/95 shadow-[0_6px_22px_rgba(90,53,139,0.08)]",
  highlight: "border border-[#d8c8ec] bg-[linear-gradient(135deg,#f5f0fb_0%,#eef4ff_100%)]",
  modal: "border border-rule bg-panel shadow-[0_24px_64px_rgba(24,11,41,0.22)]",
  dark: "border border-white/10 bg-[#1d1726] text-white shadow-xl",
}

const RADII = {
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-2xl",
  "2xl": "rounded-3xl",
}

const PADDINGS = {
  none: "",
  xs: "px-2.5 py-3 sm:px-4 sm:py-3.5",
  sm: "p-5",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-7",
  xl: "p-6 sm:p-9",
}

/** Polymorphic container box with editorial light-paper surfaces, crisp borders, and optional accent bar. */
export default function Box({
  as: Tag = "div",
  variant = "glass",
  radius = "xl",
  padding = "lg",
  accent,
  interactive = false,
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={cn(
        "relative",
        accent && "overflow-hidden",
        VARIANTS[variant],
        RADII[radius],
        PADDINGS[padding],
        interactive && "transition duration-200 hover:-translate-y-0.5 hover:border-[#b79fd4] hover:shadow-[0_14px_38px_rgba(90,53,139,0.1)]",
        className,
      )}
      {...props}
    >
      {accent ? (
        <span
          aria-hidden="true"
          className={cn("absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r", ACCENT_GRADIENTS[accent] ?? ACCENT_GRADIENTS.brand)}
        />
      ) : null}
      {children}
    </Tag>
  )
}
