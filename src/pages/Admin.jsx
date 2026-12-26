import { useCallback, useEffect, useMemo, useState } from "react"
import StatCard from "../components/cards/StatCard"
import RegistrationDetailModal from "../components/modals/RegistrationDetailModal"
import Badge from "../components/ui/Badge"
import Box from "../components/ui/Box"
import Button from "../components/ui/Button"
import Container from "../components/ui/Container"
import DataTable from "../components/ui/DataTable"
import FormField from "../components/ui/FormField"
import Grid from "../components/ui/Grid"
import JQuerySearchBar from "../components/ui/JQuerySearchBar"
import PageHero from "../components/ui/PageHero"
import Section from "../components/ui/Section"
import {
  adminLogin,
  clearAdminCache,
  deleteAdminRegistration,
  exportParticipantsCsv,
  exportParticipantsJson,
  fetchAdminRegistrations,
  getAdminToken,
  getCachedAdminRegistrations,
  saveAdminToken,
  toggleAdminPaymentConfirmation,
} from "../services/registrationService"

const EMPTY_STATS = { total: 0, paidCount: 0, unpaidCount: 0, revenue: 0, students: 0, ug: 0, pg: 0, phd: 0, academia: 0, industry: 0 }

export default function Admin() {
  const [token, setToken] = useState(() => getAdminToken())
  const [passcode, setPasscode] = useState("")
  const [showPasscode, setShowPasscode] = useState(false)
  const [authError, setAuthError] = useState("")
  const [authLoading, setAuthLoading] = useState(false)

  const [participants, setParticipants] = useState(() => getCachedAdminRegistrations()?.participants || [])
  const [stats, setStats] = useState(() => getCachedAdminRegistrations()?.stats || EMPTY_STATS)
  const [dataSource, setDataSource] = useState("")
  const [loading, setLoading] = useState(() => Boolean(getAdminToken()))
  const [loadError, setLoadError] = useState("")

  const [query, setQuery] = useState("")
  const [searchMatches, setSearchMatches] = useState(() => getCachedAdminRegistrations()?.participants || [])
  const [designationFilter, setDesignationFilter] = useState("all")
  const [degreeFilter, setDegreeFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [selected, setSelected] = useState(null)

  const applyLoadedData = useCallback((result) => {
    setParticipants(result.participants)
    setStats(result.stats)
    setDataSource(result.source)
  }, [])

  const handleLoadError = useCallback((error) => {
    if (error.status === 401) {
      saveAdminToken("")
      setToken("")
      setAuthError("Admin session expired. Please sign in again.")
    } else {
      setLoadError(error.message || "Failed to load registrations.")
    }
  }, [])

  const loadData = useCallback(
    async (activeToken) => {
      if (!activeToken) return
      setLoading(true)
      setLoadError("")
      try {
        const result = await fetchAdminRegistrations(activeToken)
        applyLoadedData(result)
      } catch (error) {
        handleLoadError(error)
      } finally {
        setLoading(false)
      }
    },
    [applyLoadedData, handleLoadError],
  )

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false
    fetchAdminRegistrations(token)
      .then((result) => {
        if (!cancelled) {
          applyLoadedData(result)
          setLoadError("")
        }
      })
      .catch((error) => {
        if (!cancelled) handleLoadError(error)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token, applyLoadedData, handleLoadError])

  const handleLogin = async (event) => {
    event.preventDefault()
    setAuthError("")
    setAuthLoading(true)
    try {
      const res = await adminLogin(passcode)
      setToken(res.token)
      setPasscode("")
    } catch (error) {
      setAuthError(error.message || "Invalid admin passcode.")
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = () => {
    saveAdminToken("")
    clearAdminCache()
    setToken("")
    setParticipants([])
    setSearchMatches([])
  }

  const handleTogglePayment = async (row) => {
    const currentlyConfirmed =
      row.paymentConfirmed !== undefined ? Boolean(row.paymentConfirmed) : row.paymentStatus === "paid"
    try {
      const res = await toggleAdminPaymentConfirmation(token, row.id, !currentlyConfirmed)
      setParticipants((prev) => prev.map((item) => (item.id === row.id ? res.registration : item)))
      if (res.stats) setStats(res.stats)
    } catch (error) {
      setLoadError(error.message || "Could not update payment confirmation.")
    }
  }

  const handleDelete = async (row) => {
    if (!window.confirm(`Remove registration ${row.registrationId} (${row.name})?`)) return
    try {
      const res = await deleteAdminRegistration(token, row.id)
      setParticipants((prev) => prev.filter((item) => item.id !== row.id))
      if (res.stats) setStats(res.stats)
    } catch (error) {
      setLoadError(error.message || "Could not delete registration.")
    }
  }

  const filtered = useMemo(() => {
    return searchMatches.filter((p) => {
      if (designationFilter !== "all" && p.designation !== designationFilter) return false
      if (degreeFilter !== "all" && p.degree !== degreeFilter) return false
      const confirmed = p.paymentConfirmed !== undefined ? Boolean(p.paymentConfirmed) : p.paymentStatus === "paid"
      if (paymentFilter === "paid" && !confirmed) return false
      if (paymentFilter === "pending" && confirmed) return false
      return true
    })
  }, [searchMatches, designationFilter, degreeFilter, paymentFilter])

  const columns = [
    {
      key: "registrationId",
      label: "Reg ID",
      render: (row) => <span className="font-mono text-xs font-semibold text-accent">{row.registrationId}</span>,
    },
    {
      key: "name",
      label: "Participant",
      render: (row) => (
        <div>
          <p className="font-semibold text-ink">{row.name}</p>
          <p className="text-xs text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: "mobile",
      label: "Mobile",
      cellClassName: "whitespace-nowrap text-muted",
    },
    {
      key: "designation",
      label: "Designation",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="pill" className="capitalize">
            {row.designation}
          </Badge>
          {row.degree ? <Badge>{row.degree}</Badge> : null}
        </div>
      ),
    },
    {
      key: "details",
      label: "Affiliation / Specialization",
      render: (row) =>
        row.designation === "student" ? (
          <div>
            <p className="font-medium text-ink">{row.specialization}</p>
            {row.organization ? <p className="text-xs text-muted">{row.organization}</p> : null}
          </div>
        ) : (
          <div>
            <p className="font-medium text-ink">{row.organization}</p>
            <p className="text-xs text-muted">{row.role}</p>
          </div>
        ),
    },
    {
      key: "payment",
      label: "Payment Confirmed",
      render: (row) => {
        const confirmed =
          row.paymentConfirmed !== undefined ? Boolean(row.paymentConfirmed) : row.paymentStatus === "paid"
        return (
          <div className="flex flex-col gap-1">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={() => handleTogglePayment(row)}
                aria-label={`Payment confirmed for ${row.name}`}
                className="h-4 w-4 accent-emerald-600"
              />
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  confirmed
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-amber-300 bg-amber-50 text-amber-800"
                }`}
              >
                {confirmed ? `₹${row.amount} · Paid` : `₹${row.amount} · Pending`}
              </span>
            </label>
            <p className="font-mono text-[0.7rem] text-muted">{row.paymentMethod?.toUpperCase()}</p>
          </div>
        )
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelected(row)}
            className="cursor-pointer rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
          >
            View
          </button>
          <button
            type="button"
            onClick={() => handleDelete(row)}
            className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Remove
          </button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHero
        eyebrow="Organizer Dashboard"
        title="RISE 2027"
        accent="Admin Mode"
        subtitle="View all registered participants, verify payment confirmations, search with jQuery, and export records"
      />

      <Section surface="solid" spacing="md">
        {!token ? (
          <Container size="sm" className="max-w-md">
            <Box variant="glass" radius="2xl" padding="xl">
              <Badge className="mb-3">Organizer Access</Badge>
              <h2 className="font-display text-2xl font-bold text-ink">Enter Admin Mode</h2>
              <p className="mt-2 text-sm text-muted">
                Sign in with the organizer passcode to pull all participant records into local cache and export data.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-5">
                <FormField label="Admin Passcode" hint="Default organizer passcode: RISE2026ADMIN" required error={authError}>
                  {({ id, describedBy, invalid }) => (
                    <div className="flex gap-2">
                      <input
                        id={id}
                        name="passcode"
                        type={showPasscode ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        aria-invalid={invalid ? "true" : "false"}
                        aria-describedby={describedBy}
                        placeholder="Enter admin passcode"
                        className="form-control"
                      />
                      <button
                        type="button"
                        aria-pressed={showPasscode}
                        onClick={() => setShowPasscode((v) => !v)}
                        className="shrink-0 cursor-pointer rounded-xl border border-rule bg-paper px-4 text-xs font-semibold text-ink hover:border-accent"
                      >
                        {showPasscode ? "Hide" : "Show"}
                      </button>
                    </div>
                  )}
                </FormField>
                <Button type="submit" disabled={authLoading} className="w-full">
                  {authLoading ? "Verifying..." : "Open Admin Dashboard"}
                </Button>
              </form>
            </Box>
          </Container>
        ) : (
          <div className="space-y-8">
            <Box variant="highlight" radius="lg" padding="md" className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="pill" className="border-emerald-300 bg-emerald-50 text-emerald-700">
                  ADMIN MODE ACTIVE
                </Badge>
                <span className="text-xs font-medium text-muted">
                  Source: {dataSource === "api" ? "Server API + Local Cache" : "Local Browser Storage"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="primary"
                  onClick={() => exportParticipantsCsv(filtered)}
                  disabled={filtered.length === 0}
                  className="px-5 py-2.5 text-sm"
                >
                  Export All to CSV ({filtered.length})
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => exportParticipantsJson(filtered)}
                  disabled={filtered.length === 0}
                  className="px-4 py-2.5 text-sm"
                >
                  Export JSON
                </Button>
                <Button variant="secondary" onClick={() => loadData(token)} disabled={loading} className="px-4 py-2.5 text-sm">
                  {loading ? "Refreshing..." : "Refresh"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800"
                >
                  Exit Admin Mode
                </Button>
              </div>
            </Box>

            <Grid cols={4} gap="md">
              <StatCard value={stats.total} label="Total Participants" />
              <StatCard value={`₹${stats.revenue}`} label={`Paid (${stats.paidCount}) · Pending (${stats.unpaidCount})`} />
              <StatCard value={stats.students} label={`Students (UG ${stats.ug} · PG ${stats.pg} · PhD ${stats.phd})`} />
              <StatCard value={stats.academia + stats.industry} label={`Academia (${stats.academia}) & Industry (${stats.industry})`} />
            </Grid>

            <search>
              <div className="flex flex-col gap-3 rounded-2xl border border-rule bg-panel p-4 shadow-xs lg:flex-row lg:items-center">
                <JQuerySearchBar
                  records={participants}
                  value={query}
                  onQueryChange={setQuery}
                  onFilterResults={setSearchMatches}
                  ariaLabel="Search participants"
                  placeholder="jQuery Search: name, email, mobile, Reg ID, specialization, paid/pending..."
                />
                <label className="lg:w-44">
                  <span className="sr-only">Filter by designation</span>
                  <select
                    value={designationFilter}
                    onChange={(e) => setDesignationFilter(e.target.value)}
                    className="form-control"
                  >
                    <option value="all">All Designations</option>
                    <option value="student">Student</option>
                    <option value="academia">Academia</option>
                    <option value="industry">Industry</option>
                  </select>
                </label>
                <label className="lg:w-36">
                  <span className="sr-only">Filter by degree</span>
                  <select
                    value={degreeFilter}
                    onChange={(e) => setDegreeFilter(e.target.value)}
                    className="form-control"
                  >
                    <option value="all">All Degrees</option>
                    <option value="UG">UG</option>
                    <option value="PG">PG</option>
                    <option value="PhD">PhD</option>
                  </select>
                </label>
                <label className="lg:w-40">
                  <span className="sr-only">Filter by payment status</span>
                  <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="form-control"
                  >
                    <option value="all">All Payments</option>
                    <option value="paid">Paid Confirmed</option>
                    <option value="pending">Pending</option>
                  </select>
                </label>
              </div>
            </search>

            {loadError ? (
              <p role="status" className="text-sm font-medium text-rose-600">
                {loadError}
              </p>
            ) : null}

            <DataTable
              caption="RISE 2027 Registered Participants"
              captionId="participants-table-caption"
              columns={columns}
              rows={filtered}
              emptyMessage={
                participants.length === 0
                  ? "No registrations yet. Participants who complete the registration form will appear here."
                  : "No participants match the current jQuery search or filters."
              }
            />
          </div>
        )}
      </Section>

      <RegistrationDetailModal registration={selected} onClose={() => setSelected(null)} />
    </>
  )
}
