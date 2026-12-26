import { cn } from "../../utils"

const SIZES = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-[1256px]",
}

/** Centered responsive max-width container. */
export default function Container({ size = "lg", className, children }) {
  return <div className={cn("mx-auto w-full", SIZES[size], className)}>{children}</div>
}
