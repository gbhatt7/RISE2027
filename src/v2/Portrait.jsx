import { useState } from "react"
import { cn } from "../utils"

/**
 * Square scholar photo. Most come from iiitb.ac.in, so if one cannot be loaded the
 * scholar's initials take its place instead of a broken image.
 */
export default function Portrait({ person, className }) {
  const [failed, setFailed] = useState(null)

  if (failed === person.portrait) {
    const words = person.name.split(/[\s.]+/).filter(Boolean)
    const initials = `${words[0][0]}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase()
    return (
      <span aria-hidden="true" className={cn("v2-initials", className)}>
        {initials}
      </span>
    )
  }
  return <img src={person.portrait} alt="" loading="lazy" onError={() => setFailed(person.portrait)} className={cn("bg-slate-200 object-cover", className)} />
}
