import { useRef } from "react"
import { cn } from "../utils"

/** Stills of the 3D stations, one per side, rendered from world/stations.js. */
const files = import.meta.glob("./assets/scenes/*.webp", { eager: true, import: "default" })
const still = (id, time) => files[`./assets/scenes/${id}-${time}.webp`]

/** The light version of a scene on a transparent ground. */
export function Scene({ id, className }) {
  return <img src={still(id, "day")} alt="" width="760" height="620" loading="lazy" className={cn("h-auto w-full", className)} />
}

/**
 * One scene on both sides of the line. The line follows the pointer, and rests on the side
 * that is passed in (`null` shows half and half).
 */
export function SplitScene({ id, side = null, className }) {
  const ref = useRef(null)
  const rest = { ally: 112, adversary: -12 }[side] ?? 50

  const follow = (event) => {
    if (event.pointerType !== "mouse") return
    const rect = ref.current.getBoundingClientRect()
    ref.current.style.setProperty("--p", String(((event.clientX - rect.left) / rect.width) * 100))
  }
  const release = () => ref.current.style.removeProperty("--p")

  return (
    <div
      ref={ref}
      aria-hidden="true"
      onPointerMove={follow}
      onPointerLeave={release}
      style={{ "--rest": rest }}
      className={cn("v2-split-scene", className)}
    >
      <img src={still(id, "day")} alt="" width="760" height="620" loading="lazy" />
      <img src={still(id, "night")} alt="" width="760" height="620" loading="lazy" />
    </div>
  )
}
