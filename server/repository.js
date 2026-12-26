import fs from "node:fs/promises"
import path from "node:path"

/**
 * Maps a PostgreSQL row (snake_case from db/schema.sql) to API domain shape.
 * Ready for direct use when swapping in a `pg` Pool adapter.
 */
export function fromDbRow(row) {
  return {
    id: row.id,
    registrationId: row.registration_id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    designation: row.designation,
    degree: row.degree || "",
    specialization: row.specialization || "",
    organization: row.organization || "",
    role: row.role || "",
    paymentMethod: row.payment_method,
    paymentRef: row.payment_ref,
    amount: Number(row.amount_inr),
    paymentConfirmed: Boolean(row.payment_confirmed),
    paymentStatus: row.payment_status,
    transactionId: row.transaction_id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at,
  }
}

/**
 * Maps an API domain registration object to PostgreSQL column values (db/schema.sql).
 */
export function toDbRow(record) {
  return {
    id: record.id,
    registration_id: record.registrationId,
    name: record.name,
    email: record.email,
    mobile: record.mobile,
    designation: record.designation,
    degree: record.degree || "",
    specialization: record.specialization || "",
    organization: record.organization || "",
    role: record.role || "",
    payment_method: record.paymentMethod,
    payment_ref: record.paymentRef,
    amount_inr: Number(record.amount),
    payment_confirmed: Boolean(record.paymentConfirmed),
    payment_status: record.paymentStatus,
    transaction_id: record.transactionId,
    created_at: record.createdAt,
    updated_at: record.updatedAt || record.createdAt,
  }
}

class JsonRegistrationRepository {
  constructor(dataDir) {
    this.kind = "json"
    this.dataDir = dataDir
    this.dataFile = path.join(dataDir, "registrations.json")
    this.writeQueue = Promise.resolve()
  }

  async init() {
    await fs.mkdir(this.dataDir, { recursive: true })
    try {
      await fs.access(this.dataFile)
    } catch {
      await fs.writeFile(this.dataFile, "[]\n", "utf8")
    }
  }

  async #readAll() {
    await this.init()
    const raw = await fs.readFile(this.dataFile, "utf8")
    try {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }

  #writeAll(records) {
    this.writeQueue = this.writeQueue.then(async () => {
      await this.init()
      const tempFile = `${this.dataFile}.tmp`
      await fs.writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`, "utf8")
      await fs.rename(tempFile, this.dataFile)
    })
    return this.writeQueue
  }

  async listAll() {
    return this.#readAll()
  }

  /** Next registration number: one above the highest ever used, so removing a record never repeats an ID. */
  async nextNumber() {
    const all = await this.#readAll()
    return all.reduce((max, r) => Math.max(max, Number(String(r.registrationId).split("-").pop()) || 0), 1000) + 1
  }

  async findById(id) {
    const all = await this.#readAll()
    return all.find((r) => r.id === id) || null
  }

  async findByEmail(email) {
    const target = String(email || "").trim().toLowerCase()
    const all = await this.#readAll()
    return all.find((r) => r.email.toLowerCase() === target) || null
  }

  async findByCredentials({ email, mobile, registrationId }) {
    const cleanEmail = String(email || "").trim().toLowerCase()
    const cleanMobile = String(mobile || "").replace(/\D/g, "")
    const cleanRegId = String(registrationId || "").trim().toUpperCase()
    const all = await this.#readAll()

    return (
      all.find((r) => {
        if (r.email.toLowerCase() !== cleanEmail) return false
        if (cleanRegId && r.registrationId.toUpperCase() === cleanRegId) return true
        if (cleanMobile && r.mobile.replace(/\D/g, "").slice(-10) === cleanMobile.slice(-10)) return true
        return false
      }) || null
    )
  }

  async create(record) {
    const all = await this.#readAll()
    const next = [record, ...all]
    await this.#writeAll(next)
    return record
  }

  async updatePaymentConfirmation(id, confirmed) {
    const all = await this.#readAll()
    const index = all.findIndex((r) => r.id === id)
    if (index === -1) return null
    const updated = {
      ...all[index],
      paymentConfirmed: Boolean(confirmed),
      paymentStatus: confirmed ? "paid" : "pending",
      updatedAt: new Date().toISOString(),
    }
    all[index] = updated
    await this.#writeAll(all)
    return updated
  }

  async remove(id) {
    const all = await this.#readAll()
    const next = all.filter((r) => r.id !== id)
    if (next.length === all.length) return false
    await this.#writeAll(next)
    return true
  }
}

/**
 * Creates the persistence repository.
 * Currently backed by local JSON storage; when connecting an external PostgreSQL
 * server (db/schema.sql + DATABASE_URL), implement PostgresRegistrationRepository
 * with the exact same async methods and `fromDbRow` / `toDbRow` mappers.
 */
export function createRepository({ dataDir, databaseUrl } = {}) {
  if (databaseUrl) {
    console.info("DATABASE_URL detected; attach your pg Pool adapter in server/repository.js when ready.")
  }
  return new JsonRegistrationRepository(dataDir || path.resolve(process.cwd(), "data"))
}
