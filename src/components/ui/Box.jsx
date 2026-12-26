import { cn } from "../../utils"

const VARIANTS = {
  glass: "border border-rule bg-panel",
  elevated: "border border-rule bg-panel",
  subtle: "border border-rule bg-[#f4f0f9]",
  countdown: "border border-rule bg-panel",
  highlight: "bg-[#f4f0f9]",
  modal: "border border-rule bg-panel shadow-[0_24px_64px_rgba(24,11,41,0.22)]",
  dark: "border border-white/10 bg-[#1b1233] text-white shadow-xl",
}

const RADII = {
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-lg",
  "2xl": "rounded-xl",
}

const PADDINGS = {
  none: "",
  xs: "px-2.5 py-3 sm:px-4 sm:py-3.5",
  sm: "p-5",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-7",
  xl: "p-6 sm:p-9",
}

/** Polymorphic container box with light surfaces and crisp borders. */
export default function Box({
  as: Tag = "div",
  variant = "glass",
  radius = "xl",
  padding = "lg",
  interactive = false,
  className,
  children,
  accent: _accent,
  ...props
}) {
  return (
    <Tag
      className={cn(
        "relative",
        VARIANTS[variant],
        RADII[radius],
        PADDINGS[padding],
        interactive && "transition duration-200 hover:border-ink",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}
