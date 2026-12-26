import { cn } from "../../utils"

const COLS = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  "2-sm": "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3",
  "3-stats": "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  "4-compact": "grid-cols-4",
  gallery: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  footer: "md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]",
}

const GAPS = {
  xs: "gap-2 sm:gap-3",
  sm: "gap-3 sm:gap-4",
  md: "gap-5",
  lg: "gap-6",
  xl: "gap-10 lg:gap-12",
}

/** Reusable responsive CSS Grid primitive with column presets and consistent spacing. */
export default function Grid({ as: Tag = "div", cols = 3, gap = "md", className, children, ...props }) {
  return (
    <Tag className={cn("grid", COLS[cols] ?? cols, GAPS[gap], className)} {...props}>
      {children}
    </Tag>
  )
}
