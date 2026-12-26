import { REGISTRATION_FEE } from "../config/site"

const STORAGE_RECORDS_KEY = "rise2026_registrations"
const STORAGE_USER_KEY = "rise2026_current_user"
const STORAGE_USER_TOKEN_KEY = "rise2026_user_token"
const STORAGE_ADMIN_KEY = "rise2026_admin_session"
const STORAGE_ADMIN_CACHE_KEY = "rise2026_admin_cache"
const LOCAL_ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || ""

/** Without the API, records can be kept in the browser for local development only, never on the live site. */
const OFFLINE_MODE = import.meta.env.DEV

function readLocalRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_RECORDS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalRecords(records) {
  localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(records))
}

export function getSavedUserPass() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function getSavedUserToken() {
  return localStorage.getItem(STORAGE_USER_TOKEN_KEY) || ""
}

export function saveUserSession(registration, userToken) {
  if (!registration) {
    localStorage.removeItem(STORAGE_USER_KEY)
    localStorage.removeItem(STORAGE_USER_TOKEN_KEY)
  } else {
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(registration))
    if (userToken) {
      localStorage.setItem(STORAGE_USER_TOKEN_KEY, userToken)
    }
  }
  window.dispatchEvent(new CustomEvent("rise-user-session-change"))
}

export function getAdminToken() {
  return sessionStorage.getItem(STORAGE_ADMIN_KEY) || ""
}

export function saveAdminToken(token) {
  if (!token) {
    sessionStorage.removeItem(STORAGE_ADMIN_KEY)
    return
  }
  sessionStorage.setItem(STORAGE_ADMIN_KEY, token)
}

export function getCachedAdminRegistrations() {
  try {
    const raw = localStorage.getItem(STORAGE_ADMIN_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed?.participants)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveAdminCache(participants, stats) {
  localStorage.setItem(
    STORAGE_ADMIN_CACHE_KEY,
    JSON.stringify({
      participants,
      stats: stats || summarizeRegistrations(participants),
      cachedAt: new Date().toISOString(),
    }),
  )
}

export function clearAdminCache() {
  localStorage.removeItem(STORAGE_ADMIN_CACHE_KEY)
}

export function summarizeRegistrations(records) {
  return records.reduce(
    (acc, item) => {
      const confirmed = item.paymentConfirmed !== undefined ? Boolean(item.paymentConfirmed) : item.paymentStatus === "paid"
      acc.total += 1
      if (confirmed) {
        acc.paidCount += 1
        acc.revenue += Number(item.amount || REGISTRATION_FEE)
      } else {
        acc.unpaidCount += 1
      }
      if (item.designation === "student") {
        acc.students += 1
        if (item.degree === "UG") acc.ug += 1
        if (item.degree === "PG") acc.pg += 1
        if (item.degree === "PhD") acc.phd += 1
      } else if (item.designation === "academia") {
        acc.academia += 1
      } else if (item.designation === "industry") {
        acc.industry += 1
      }
      return acc
    },
    { total: 0, paidCount: 0, unpaidCount: 0, revenue: 0, students: 0, ug: 0, pg: 0, phd: 0, academia: 0, industry: 0 },
  )
}

async function apiFetch(path, options = {}) {
  const response = await fetch(path, options)
  const contentType = response.headers.get("content-type") || ""
  if (!contentType.includes("application/json")) {
    throw new Error("API_UNAVAILABLE")
  }
  const data = await response.json()
  if (!response.ok) {
    const err = new Error(data.error || "Request failed")
    err.status = response.status
    err.payload = data
    throw err
  }
  return data
}

function isNetworkOrUnavailable(error) {
  return OFFLINE_MODE && isUnavailable(error)
}

function isUnavailable(error) {
  return (
    error.message === "API_UNAVAILABLE" ||
    error instanceof TypeError ||
    error.status === 502 ||
    error.status === 503 ||
    error.status === 504
  )
}

export async function createRegistration(payload) {
  try {
    const data = await apiFetch("/api/registrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    saveUserSession(data.registration, data.userToken)
    return { registration: data.registration, source: "api" }
  } catch (error) {
    if (!isNetworkOrUnavailable(error)) {
      if (isUnavailable(error)) {
        throw new Error("Registration is unavailable right now and nothing was saved. Please try again in a few minutes.")
      }
      throw error
    }

    const records = readLocalRecords()
    const email = String(payload.email || "").trim().toLowerCase()
    const duplicate = records.find((r) => r.email.toLowerCase() === email)
    if (duplicate) {
      const err = new Error("This email is already registered. Open your pass with your email and mobile number.")
      err.status = 409
      throw err
    }

    const now = new Date().toISOString()
    const record = {
      id: crypto.randomUUID(),
      registrationId: `RISE27-${1001 + records.length}`,
      name: String(payload.name || "").trim(),
      email,
      mobile: String(payload.mobile || "").trim(),
      designation: payload.designation,
      degree: payload.designation === "student" ? payload.degree : "",
      specialization: payload.designation === "student" ? String(payload.specialization || "").trim() : "",
      organization: String(payload.organization || "").trim(),
      role: payload.designation === "student" ? "Student" : String(payload.role || "").trim(),
      paymentMethod: payload.paymentMethod,
      paymentRef: String(payload.paymentRef || "").trim(),
      amount: REGISTRATION_FEE,
      paymentConfirmed: false,
      paymentStatus: "pending",
      transactionId: `TXN-RISE27-${Date.now().toString(36).toUpperCase()}`,
      createdAt: now,
      updatedAt: now,
    }
    const next = [record, ...records]
    writeLocalRecords(next)
    saveUserSession(record, `local-user:${record.id}`)
    return { registration: record, source: "local" }
  }
}

export async function loginUserProfile({ email, mobile, registrationId }) {
  try {
    const data = await apiFetch("/api/user/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, mobile, registrationId }),
    })
    saveUserSession(data.registration, data.userToken)
    return { registration: data.registration, source: "api" }
  } catch (error) {
    if (!isNetworkOrUnavailable(error)) {
      if (isUnavailable(error)) throw new Error("We could not reach the registration server. Please try again in a few minutes.")
      throw error
    }

    const records = readLocalRecords()
    const cleanEmail = String(email || "").trim().toLowerCase()
    const cleanMobile = String(mobile || "").replace(/\D/g, "")
    const cleanRegId = String(registrationId || "").trim().toUpperCase()

    const match = records.find((r) => {
      if (r.email.toLowerCase() !== cleanEmail) return false
      if (cleanRegId && r.registrationId.toUpperCase() === cleanRegId) return true
      if (cleanMobile && r.mobile.replace(/\D/g, "").slice(-10) === cleanMobile.slice(-10)) return true
      return false
    })
    if (!match) throw new Error("No matching registration found.")
    saveUserSession(match, `local-user:${match.id}`)
    return { registration: match, source: "local" }
  }
}

/** Pulls ONLY the authenticated user's own registration record and updates localStorage. */
export async function fetchUserProfile() {
  const token = getSavedUserToken()
  const cached = getSavedUserPass()
  if (!token) return { registration: cached, source: cached ? "local" : "" }

  if (token.startsWith("local-user:")) {
    const userId = token.slice("local-user:".length)
    const match = readLocalRecords().find((r) => r.id === userId) || cached
    if (match) saveUserSession(match, token)
    return { registration: match || null, source: "local" }
  }

  try {
    const data = await apiFetch("/api/user/profile", {
      headers: { Authorization: `Bearer ${token}` },
    })
    saveUserSession(data.registration, token)
    return { registration: data.registration, source: "api" }
  } catch (error) {
    if (error.status === 401 || error.status === 404) {
      saveUserSession(null)
      return { registration: null, source: "api" }
    }
    return { registration: cached, source: "local" }
  }
}

export async function adminLogin(passcode) {
  try {
    const data = await apiFetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    })
    saveAdminToken(data.token)
    return { token: data.token, source: "api" }
  } catch (error) {
    if (!isNetworkOrUnavailable(error)) {
      if (isUnavailable(error)) throw new Error("The registration server is not reachable.")
      throw error
    }
    if (!LOCAL_ADMIN_PASSCODE || passcode !== LOCAL_ADMIN_PASSCODE) {
      throw new Error("Invalid admin passcode.")
    }
    const token = "local-admin-session"
    saveAdminToken(token)
    return { token, source: "local" }
  }
}

/** Pulls ALL participant records for Admin Mode and caches them in localStorage. */
export async function fetchAdminRegistrations(token) {
  if (token === "local-admin-session") {
    const participants = readLocalRecords()
    const stats = summarizeRegistrations(participants)
    saveAdminCache(participants, stats)
    return { participants, stats, source: "local" }
  }
  try {
    const data = await apiFetch("/api/admin/registrations", {
      headers: { Authorization: `Bearer ${token}` },
    })
    saveAdminCache(data.participants, data.stats)
    return { participants: data.participants, stats: data.stats, source: "api" }
  } catch (error) {
    if (!isNetworkOrUnavailable(error)) throw error
    const participants = readLocalRecords()
    const stats = summarizeRegistrations(participants)
    saveAdminCache(participants, stats)
    return { participants, stats, source: "local" }
  }
}

export async function toggleAdminPaymentConfirmation(token, id, paymentConfirmed) {
  if (token === "local-admin-session") {
    const records = readLocalRecords().map((r) =>
      r.id === id
        ? {
            ...r,
            paymentConfirmed: Boolean(paymentConfirmed),
            paymentStatus: paymentConfirmed ? "paid" : "pending",
            updatedAt: new Date().toISOString(),
          }
        : r,
    )
    writeLocalRecords(records)
    const stats = summarizeRegistrations(records)
    saveAdminCache(records, stats)
    return { registration: records.find((r) => r.id === id), stats }
  }

  try {
    const data = await apiFetch(`/api/admin/registrations/${encodeURIComponent(id)}/payment`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ paymentConfirmed: Boolean(paymentConfirmed) }),
    })
    const cached = getCachedAdminRegistrations()
    if (cached) {
      const next = cached.participants.map((p) => (p.id === id ? data.registration : p))
      saveAdminCache(next, data.stats)
    }
    return data
  } catch (error) {
    if (!isNetworkOrUnavailable(error)) throw error
    const records = readLocalRecords().map((r) =>
      r.id === id
        ? {
            ...r,
            paymentConfirmed: Boolean(paymentConfirmed),
            paymentStatus: paymentConfirmed ? "paid" : "pending",
            updatedAt: new Date().toISOString(),
          }
        : r,
    )
    writeLocalRecords(records)
    const stats = summarizeRegistrations(records)
    saveAdminCache(records, stats)
    return { registration: records.find((r) => r.id === id), stats }
  }
}

export async function deleteAdminRegistration(token, id) {
  if (token === "local-admin-session") {
    const next = readLocalRecords().filter((r) => r.id !== id)
    writeLocalRecords(next)
    const stats = summarizeRegistrations(next)
    saveAdminCache(next, stats)
    return { stats }
  }
  try {
    const data = await apiFetch(`/api/admin/registrations/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
    const cached = getCachedAdminRegistrations()
    if (cached) {
      saveAdminCache(
        cached.participants.filter((p) => p.id !== id),
        data.stats,
      )
    }
    return data
  } catch (error) {
    if (!isNetworkOrUnavailable(error)) throw error
    const next = readLocalRecords().filter((r) => r.id !== id)
    writeLocalRecords(next)
    const stats = summarizeRegistrations(next)
    saveAdminCache(next, stats)
    return { stats }
  }
}

function csvCell(value) {
  const text = String(value ?? "")
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

export function exportParticipantsCsv(participants) {
  const headers = [
    "Registration ID",
    "Name",
    "Email",
    "Mobile",
    "Designation",
    "Degree",
    "Specialization",
    "Organization",
    "Role",
    "Payment Method",
    "Payment Reference",
    "Amount (INR)",
    "Payment Confirmed",
    "Payment Status",
    "Transaction ID",
    "Registered At",
  ]
  const rows = participants.map((r) => {
    const confirmed = r.paymentConfirmed !== undefined ? Boolean(r.paymentConfirmed) : r.paymentStatus === "paid"
    return [
      r.registrationId,
      r.name,
      r.email,
      r.mobile,
      r.designation,
      r.degree,
      r.specialization,
      r.organization,
      r.role,
      r.paymentMethod,
      r.paymentRef,
      r.amount,
      confirmed ? "Yes" : "No",
      r.paymentStatus,
      r.transactionId,
      r.createdAt,
    ]
  })
  const csv = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`
  triggerDownload(csv, `rise-2027-participants-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8")
}

export function exportParticipantsJson(participants) {
  const json = `${JSON.stringify(participants, null, 2)}\n`
  triggerDownload(
    json,
    `rise-2027-participants-${new Date().toISOString().slice(0, 10)}.json`,
    "application/json;charset=utf-8",
  )
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
