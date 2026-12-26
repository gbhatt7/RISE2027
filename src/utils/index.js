/** Join truthy class names into a single space-delimited string. */
export function cn(...classes) {
  return classes.filter(Boolean).join(" ")
}

/** Resolve a relative or remote asset path into a safe public URL. */
export function assetUrl(path) {
  if (!path) return ""
  if (path.startsWith("http") || path.startsWith("mailto:")) return path
  const clean = path.replace(/^\/+/, "")
  return `/${encodeURI(clean)}`
}

/** Normalize external website/LinkedIn/email href values. */
export function externalHref(url) {
  if (!url) return ""
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:")) {
    return url
  }
  if (url.startsWith("www.") || url.includes("linkedin.com")) {
    return `https://${url.replace(/^\/+/, "")}`
  }
  return assetUrl(url)
}

/** Compute remaining countdown time parts for a target timestamp. */
export function getCountdownParts(targetTimestamp, now = Date.now()) {
  const gap = targetTimestamp - now
  if (gap <= 0) {
    return { days: "0", hours: "0", minutes: "0", seconds: "0" }
  }
  return {
    days: String(Math.floor(gap / 86400000)),
    hours: String(Math.floor((gap % 86400000) / 3600000)),
    minutes: String(Math.floor((gap % 3600000) / 60000)),
    seconds: String(Math.floor((gap % 60000) / 1000)),
  }
}

/** Sort items alphabetically by `name` (case-insensitive). */
export function sortByName(items) {
  return [...items].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }))
}

/** Filter scholars across name, role, department, and bio text. */
export function filterScholars(scholars, query) {
  const needle = query.trim().toLowerCase()
  if (!needle) return scholars
  return scholars.filter((person) =>
    [person.name, person.role, person.department, person.about]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(needle),
  )
}
