import { useCallback, useEffect, useState } from "react"
import { CALL_LABEL, STOPS } from "./theme"

const STORE_KEY = "rise-v2-calls"

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}")
    return Object.fromEntries(STOPS.filter((s) => CALL_LABEL[saved?.[s.id]]).map((s) => [s.id, saved[s.id]]))
  } catch {
    return {}
  }
}

/** The visitor's calls, kept in this browser only. */
export function useCalls() {
  const [calls, setCalls] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(calls))
    } catch {
      // Private mode: calls last for this visit.
    }
  }, [calls])

  /** Pass null to take a call back. */
  const setCall = useCallback((id, call) => {
    setCalls((prev) => {
      const next = { ...prev }
      if (call) next[id] = call
      else delete next[id]
      return next
    })
  }, [])
  const resetCalls = useCallback(() => setCalls({}), [])

  return { calls, setCall, resetCalls }
}
