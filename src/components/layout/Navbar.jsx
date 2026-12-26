import { useEffect, useState } from "react"
import { NavLink, useLocation, useNavigate } from "react-router-dom"
import { NAV_PAGE_LINKS, NAV_SECTION_LINKS } from "../../config/site"
import { getSavedUserPass, saveUserSession } from "../../services/registrationService"
import { cn } from "../../utils"
import Container from "../ui/Container"
import { LogInIcon, LogOutIcon, RiseMark, ShieldIcon, UserIcon } from "../ui/Icons"

function navLinkClass(active) {
  return cn(
    "relative flex min-h-11 items-center whitespace-nowrap px-3 text-sm font-medium transition-colors",
    active
      ? "text-ink font-semibold after:absolute after:bottom-1 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:bg-accent"
      : "text-muted hover:text-accent",
  )
}

function drawerLinkClass(active) {
  return cn(
    "flex min-h-11 items-center gap-2.5 rounded-lg px-3.5 text-sm font-medium transition-colors",
    active ? "bg-[#eee6f8] font-semibold text-accent" : "text-muted hover:bg-[#f3eef9] hover:text-ink",
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userPass, setUserPass] = useState(() => getSavedUserPass())
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const syncSession = () => setUserPass(getSavedUserPass())
    window.addEventListener("rise-user-session-change", syncSession)
    window.addEventListener("storage", syncSession)
    return () => {
      window.removeEventListener("rise-user-session-change", syncSession)
      window.removeEventListener("storage", syncSession)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [open])

  const closeDrawer = () => setOpen(false)

  const handleLogout = () => {
    saveUserSession(null)
    setUserPass(null)
    closeDrawer()
    if (location.pathname === "/register") {
      navigate("/")
    }
  }

  const firstName = userPass?.name ? userPass.name.split(/\s+/)[0] : ""

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-colors",
          scrolled
            ? "border-rule bg-paper/92 shadow-[0_6px_28px_rgba(29,23,38,0.06)] backdrop-blur-xl"
            : "border-rule/70 bg-paper/80 backdrop-blur-md",
        )}
      >
        <Container className="flex h-[72px] items-center justify-between gap-4 px-5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <NavLink
            to="/"
            onClick={closeDrawer}
            className="flex min-h-11 shrink-0 items-center gap-2.5 justify-self-start text-ink"
            aria-label="IIIT-B RISE 2027 home"
          >
            <RiseMark size={29} />
            <span className="font-display text-lg font-bold tracking-[-0.035em]">
              RISE 2027
              <span className="ml-2 border-l border-rule pl-2 text-xs font-semibold tracking-normal text-muted sm:text-sm">
                IIIT-B
              </span>
            </span>
          </NavLink>

          <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex xl:gap-6">
            {NAV_PAGE_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => navLinkClass(isActive)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 justify-self-end">
            <NavLink
              to="/register?tab=pass"
              onClick={closeDrawer}
              aria-label={userPass ? `Signed in as ${userPass.name}` : "User account and pass"}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rule bg-panel px-3 py-1.5 text-xs font-semibold text-ink shadow-xs transition hover:border-accent hover:text-accent sm:px-3.5"
            >
              <span className="relative grid h-6 w-6 place-items-center rounded-full bg-[#eee6f8] text-accent">
                <UserIcon size={14} />
                {userPass ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-panel bg-emerald-500"
                  />
                ) : null}
              </span>
              <span className="hidden max-w-[110px] truncate sm:inline">
                {userPass ? firstName : "Account"}
              </span>
            </NavLink>

            <button
              type="button"
              className="relative z-[60] grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-rule bg-panel text-ink transition hover:border-accent hover:bg-[#f2ecfa]"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="site-nav-drawer"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="flex flex-col gap-[5px]">
                <span
                  className={cn("block h-0.5 w-5 rounded bg-current transition", open && "translate-y-[7px] rotate-45")}
                />
                <span className={cn("block h-0.5 w-5 rounded bg-current transition", open && "opacity-0")} />
                <span
                  className={cn("block h-0.5 w-5 rounded bg-current transition", open && "-translate-y-[7px] -rotate-45")}
                />
              </span>
            </button>
          </div>
        </Container>
      </header>

      <button
        type="button"
        aria-label="Close menu"
        className={cn(
          "fixed inset-0 z-40 bg-[#1d1726]/30 backdrop-blur-[2px] transition",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={closeDrawer}
      />

      <aside
        id="site-nav-drawer"
        aria-label="Site navigation"
        className={cn(
          "fixed top-0 right-0 z-50 flex h-dvh w-[min(100%,320px)] flex-col overflow-y-auto border-l border-rule bg-panel px-5 pt-24 pb-8 shadow-2xl transition-transform duration-300",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="mb-6 rounded-2xl border border-rule bg-paper p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#e6daf6] text-accent">
              <UserIcon size={20} />
            </div>
            <div className="min-w-0 flex-1">
              {userPass ? (
                <>
                  <p className="truncate font-display text-sm font-bold text-ink">{userPass.name}</p>
                  <p className="truncate font-mono text-[11px] text-accent">
                    {userPass.registrationId} ·{" "}
                    {userPass.paymentConfirmed !== false ? "Paid" : "Pending"}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-sm font-bold text-ink">Participant Portal</p>
                  <p className="text-xs text-muted">Sign in or register for RISE 2027</p>
                </>
              )}
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-2">
            {userPass ? (
              <>
                <NavLink
                  to="/register?tab=pass"
                  onClick={closeDrawer}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-ink px-3 text-xs font-semibold text-white transition hover:bg-accent"
                >
                  <UserIcon size={15} />
                  My Profile & Pass
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  <LogOutIcon size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/register?tab=pass"
                  onClick={closeDrawer}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-ink px-3 text-xs font-semibold text-white transition hover:bg-accent"
                >
                  <LogInIcon size={15} />
                  Login to My Pass
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={closeDrawer}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rule bg-panel px-3 text-xs font-semibold text-ink transition hover:border-accent hover:text-accent"
                >
                  Register for RISE 2027
                </NavLink>
              </>
            )}
          </div>
        </div>

        <p className="mb-1.5 px-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
          Pages
        </p>
        <div className="flex flex-col gap-0.5">
          {NAV_PAGE_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={closeDrawer}
              className={({ isActive }) => drawerLinkClass(isActive)}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <p className="mt-5 mb-1.5 px-3.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
          On This Event
        </p>
        <div className="flex flex-col gap-0.5">
          {NAV_SECTION_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={closeDrawer}
              className={drawerLinkClass(Boolean(location.hash && link.to.endsWith(location.hash)))}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="mt-auto space-y-2 border-t border-rule pt-4">
          <NavLink
            to="/v2"
            onClick={closeDrawer}
            className="flex min-h-10 items-center justify-between rounded-lg border border-accent/30 bg-[#f2ecfa] px-3.5 text-xs font-semibold text-accent transition hover:bg-[#e7daf7]"
          >
            <span>Preview New V2 Design</span>
            <span>→</span>
          </NavLink>
          <NavLink
            to="/admin"
            onClick={closeDrawer}
            className={({ isActive }) => drawerLinkClass(isActive)}
          >
            <ShieldIcon size={16} />
            Admin Mode
          </NavLink>
        </div>
      </aside>
    </>
  )
}
