import crypto from "node:crypto"
import http from "node:http"
import path from "node:path"
import { createRepository } from "./repository.js"

const PORT = Number(process.env.PORT || 4000)
const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), "data")
const DATABASE_URL = process.env.DATABASE_URL || ""
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "RISE2026ADMIN"
const TOKEN_SECRET = process.env.ADMIN_SECRET || crypto.createHash("sha256").update(ADMIN_PASSCODE).digest("hex")
const REGISTRATION_FEE = 99

const repo = createRepository({ dataDir: DATA_DIR, databaseUrl: DATABASE_URL })

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  })
  res.end(body)
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > 1024 * 64) throw new Error("Request body too large")
    chunks.push(chunk)
  }
  if (chunks.length === 0) return {}
  return JSON.parse(Buffer.concat(chunks).toString("utf8"))
}

function signToken(claims, ttlMs = 12 * 3600 * 1000) {
  const payload = Buffer.from(JSON.stringify({ ...claims, exp: Date.now() + ttlMs })).toString("base64url")
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url")
  return `${payload}.${sig}`
}

function verifyToken(req, expectedRole) {
  const auth = req.headers.authorization || ""
  if (!auth.startsWith("Bearer ")) return null
  const token = auth.slice(7).trim()
  const [payload, sig] = token.split(".")
  if (!payload || !sig) return null
  const expected = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url")
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    if (parsed.role !== expectedRole || Number(parsed.exp) <= Date.now()) return null
    return parsed
  } catch {
    return null
  }
}

function csvCell(value) {
  const text = String(value ?? "")
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function buildCsv(records) {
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
  const rows = records.map((r) => [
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
    r.paymentConfirmed ? "Yes" : "No",
    r.paymentStatus,
    r.transactionId,
    r.createdAt,
  ])
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`
}

function validateRegistration(body) {
  const name = String(body.name || "").trim()
  const email = String(body.email || "").trim().toLowerCase()
  const mobile = String(body.mobile || "").trim()
  const designation = String(body.designation || "").trim().toLowerCase()
  const degree = String(body.degree || "").trim()
  const specialization = String(body.specialization || "").trim()
  const organization = String(body.organization || "").trim()
  const role = String(body.role || "").trim()
  const paymentMethod = String(body.paymentMethod || "").trim().toLowerCase()
  const paymentRef = String(body.paymentRef || "").trim()
  const paymentConfirmed = body.paymentConfirmed === undefined ? true : Boolean(body.paymentConfirmed)

  if (name.length < 2) return { error: "Please enter your full name." }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Please enter a valid email address." }
  if (mobile.replace(/\D/g, "").length < 10) return { error: "Please enter a valid 10-digit mobile number." }
  if (!["student", "academia", "industry"].includes(designation)) {
    return { error: "Please select a valid designation." }
  }
  if (designation === "student") {
    if (!["UG", "PG", "PhD"].includes(degree)) return { error: "Please select a degree (UG, PG, or PhD)." }
    if (!specialization) return { error: "Please enter your specialization." }
  } else {
    if (!organization) return { error: "Please enter your institution or organization." }
    if (!role) return { error: "Please enter your role or title." }
  }
  if (!["upi", "card", "netbanking"].includes(paymentMethod)) {
    return { error: "Please select a valid payment method." }
  }
  if (!paymentRef) return { error: "Please complete the payment details." }

  return {
    data: {
      name,
      email,
      mobile,
      designation,
      degree: designation === "student" ? degree : "",
      specialization: designation === "student" ? specialization : "",
      organization,
      role: designation === "student" ? "Student" : role,
      paymentMethod,
      paymentRef,
      paymentConfirmed,
      paymentStatus: paymentConfirmed ? "paid" : "pending",
    },
  }
}

function summarize(records) {
  return records.reduce(
    (acc, item) => {
      acc.total += 1
      if (item.paymentConfirmed) {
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

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`)
    const pathname = url.pathname

    if (req.method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, storage: repo.kind })
    }

    // Create participant registration + issue scoped user token
    if (req.method === "POST" && pathname === "/api/registrations") {
      const body = await readJsonBody(req)
      const parsed = validateRegistration(body)
      if (parsed.error) return sendJson(res, 400, { error: parsed.error })

      const duplicate = await repo.findByEmail(parsed.data.email)
      if (duplicate) {
        const userToken = signToken({ role: "user", userId: duplicate.id, email: duplicate.email }, 7 * 24 * 3600 * 1000)
        return sendJson(res, 409, {
          error: "This email is already registered for RISE 2026. Opening your profile pass.",
          registration: duplicate,
          userToken,
        })
      }

      const existingCount = await repo.count()
      const nextNum = 1001 + existingCount
      const suffix = crypto.randomBytes(2).toString("hex").toUpperCase()
      const now = new Date().toISOString()
      const record = {
        id: crypto.randomUUID(),
        registrationId: `RISE26-${nextNum}`,
        ...parsed.data,
        amount: REGISTRATION_FEE,
        transactionId: `TXN-RISE26-${Date.now().toString(36).toUpperCase()}-${suffix}`,
        createdAt: now,
        updatedAt: now,
      }
      await repo.create(record)
      const userToken = signToken({ role: "user", userId: record.id, email: record.email }, 7 * 24 * 3600 * 1000)
      return sendJson(res, 201, { registration: record, userToken })
    }

    // Returning user sign-in (returns scoped userToken + user's own registration only)
    if (req.method === "POST" && pathname === "/api/user/login") {
      const body = await readJsonBody(req)
      const email = String(body.email || "").trim().toLowerCase()
      const mobile = String(body.mobile || "").trim()
      const registrationId = String(body.registrationId || "").trim()
      if (!email || (!mobile && !registrationId)) {
        return sendJson(res, 400, { error: "Provide your registered email along with mobile number or Registration ID." })
      }
      const match = await repo.findByCredentials({ email, mobile, registrationId })
      if (!match) return sendJson(res, 404, { error: "No matching registration found." })
      const userToken = signToken({ role: "user", userId: match.id, email: match.email }, 7 * 24 * 3600 * 1000)
      return sendJson(res, 200, { registration: match, userToken })
    }

    // User-only API: pulls ONLY the logged-in user's own registration record
    if (req.method === "GET" && pathname === "/api/user/profile") {
      const claims = verifyToken(req, "user")
      if (!claims?.userId) return sendJson(res, 401, { error: "User authentication required." })
      const registration = await repo.findById(claims.userId)
      if (!registration) return sendJson(res, 404, { error: "User registration record not found." })
      return sendJson(res, 200, { registration })
    }

    // Convenience GET lookup (also issues userToken)
    if (req.method === "GET" && pathname === "/api/registrations/lookup") {
      const email = String(url.searchParams.get("email") || "").trim().toLowerCase()
      const mobile = String(url.searchParams.get("mobile") || "").trim()
      const registrationId = String(url.searchParams.get("registrationId") || "").trim()
      if (!email || (!mobile && !registrationId)) {
        return sendJson(res, 400, { error: "Provide your registered email along with mobile number or Registration ID." })
      }
      const match = await repo.findByCredentials({ email, mobile, registrationId })
      if (!match) return sendJson(res, 404, { error: "No matching registration found." })
      const userToken = signToken({ role: "user", userId: match.id, email: match.email }, 7 * 24 * 3600 * 1000)
      return sendJson(res, 200, { registration: match, userToken })
    }

    // Admin login
    if (req.method === "POST" && pathname === "/api/admin/login") {
      const body = await readJsonBody(req)
      const passcode = String(body.passcode || "")
      const a = Buffer.from(passcode)
      const b = Buffer.from(ADMIN_PASSCODE)
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return sendJson(res, 401, { error: "Invalid admin passcode." })
      }
      return sendJson(res, 200, { token: signToken({ role: "admin" }) })
    }

    // Admin-only APIs: pull all records, update payment confirmation, export CSV, delete
    if (pathname.startsWith("/api/admin/")) {
      if (!verifyToken(req, "admin")) {
        return sendJson(res, 401, { error: "Admin authentication required." })
      }

      if (req.method === "GET" && pathname === "/api/admin/registrations") {
        const records = await repo.listAll()
        return sendJson(res, 200, { participants: records, stats: summarize(records) })
      }

      if (req.method === "GET" && pathname === "/api/admin/export") {
        const records = await repo.listAll()
        const csv = buildCsv(records)
        const dateStamp = new Date().toISOString().slice(0, 10)
        res.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="rise-2026-participants-${dateStamp}.csv"`,
          "Cache-Control": "no-store",
        })
        return res.end(csv)
      }

      if (req.method === "PATCH" && pathname.endsWith("/payment") && pathname.startsWith("/api/admin/registrations/")) {
        const id = decodeURIComponent(
          pathname.slice("/api/admin/registrations/".length, -"/payment".length),
        )
        const body = await readJsonBody(req)
        const updated = await repo.updatePaymentConfirmation(id, Boolean(body.paymentConfirmed))
        if (!updated) return sendJson(res, 404, { error: "Registration not found." })
        const records = await repo.listAll()
        return sendJson(res, 200, { registration: updated, stats: summarize(records) })
      }

      if (req.method === "DELETE" && pathname.startsWith("/api/admin/registrations/")) {
        const id = decodeURIComponent(pathname.slice("/api/admin/registrations/".length))
        const removed = await repo.remove(id)
        if (!removed) return sendJson(res, 404, { error: "Registration not found." })
        const records = await repo.listAll()
        return sendJson(res, 200, { ok: true, stats: summarize(records) })
      }
    }

    return sendJson(res, 404, { error: "Not found" })
  } catch (error) {
    return sendJson(res, 500, { error: error instanceof Error ? error.message : "Server error" })
  }
})

repo.init().then(() => {
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`RISE 2026 registration API (${repo.kind}) listening on port ${PORT}`)
  })
})
