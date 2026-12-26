import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { getSavedUserPass, saveUserSession } from "../services/registrationService"
import { cn } from "../utils"
import { LogInIcon, LogOutIcon, RiseMark, ShieldIcon, UserIcon } from "../components/ui/Icons"

const NAV_ITEMS = [
  { id: "v2-hero", label: "Home" },
  { id: "v2-about", label: "About" },
  { id: "v2-programme", label: "Programme" },
  { id: "v2-pillars", label: "Research" },
  { id: "v2-cases", label: "The question" },
  { to: "/people", label: "Scholars" },
  { to: "/labs", label: "Labs" },
]

/**
 * Header for the whole site. On the home page the pill docks at the bottom of the opening screen and
 * follows the sections; on inner pages (`inner`) it stays at the top and links back to them.
 */
export default function V2Navbar({ side, onSideChange, hidden, inner = false }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userPass, setUserPass] = useState(() => getSavedUserPass())
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [activeId, setActiveId] = useState(inner ? null : "v2-hero")

  const headRef = useRef(null)
  const pillRef = useRef(null)
  const ballRef = useRef(null)
  const pillAnimRef = useRef(null)
  const ballAnimRef = useRef(null)
  const dockRef = useRef(inner || (typeof window !== "undefined" && window.scrollY > 100) ? "top" : "bottom")
  const scrollLockUntilRef = useRef(0)

  const getDockY = useCallback((dock) => {
    if (dock === "top") return 12
    return Math.max(16, (typeof window !== "undefined" ? window.innerHeight : 800) - 80)
  }, [])

  const applyRestingState = useCallback(
    (dock) => {
      if (headRef.current) headRef.current.dataset.dock = dock
      const pill = pillRef.current
      const ball = ballRef.current
      if (pill) {
        const y = getDockY(dock)
        pill.style.transform = `translate3d(-50%, ${y}px, 0) scale(1)`
        pill.style.opacity = "1"
        pill.style.pointerEvents = "auto"
      }
      if (ball) {
        ball.style.opacity = "0"
      }
    },
    [getDockY],
  )

  const animateDock = useCallback(
    (nextDock) => {
      if (dockRef.current === nextDock) return
      const prevDock = dockRef.current
      dockRef.current = nextDock
      // The bar appears at once; it goes only after the pill has left it
      if (nextDock === "top" && headRef.current) headRef.current.dataset.dock = "top"

      const pill = pillRef.current
      const ball = ballRef.current
      if (!pill || !ball) return

      pillAnimRef.current?.cancel()
      ballAnimRef.current?.cancel()

      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      if (reducedMotion || typeof pill.animate !== "function") {
        applyRestingState(nextDock)
        return
      }

      const fromY = getDockY(prevDock)
      const toY = getDockY(nextDock)
      const midY = (fromY + toY) / 2

      pill.style.pointerEvents = "none"

      // Pure GPU transform + opacity (zero width/height layout reflow)
      const pillAnim = pill.animate(
        [
          { offset: 0, transform: `translate3d(-50%, ${fromY}px, 0) scaleX(1) scaleY(1)`, opacity: 1 },
          { offset: 0.24, transform: `translate3d(-50%, ${fromY}px, 0) scaleX(0.14) scaleY(0.95)`, opacity: 0 },
          { offset: 0.74, transform: `translate3d(-50%, ${toY}px, 0) scaleX(0.14) scaleY(0.95)`, opacity: 0 },
          { offset: 1, transform: `translate3d(-50%, ${toY}px, 0) scaleX(1) scaleY(1)`, opacity: 1 },
        ],
        {
          duration: 580,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      )

      const ballAnim = ball.animate(
        [
          { offset: 0, transform: `translate3d(-50%, ${fromY}px, 0) scale(0.55)`, opacity: 0 },
          { offset: 0.2, transform: `translate3d(-50%, ${fromY}px, 0) scale(1.06)`, opacity: 1 },
          { offset: 0.48, transform: `translate3d(-50%, ${midY}px, 0) scale(0.92, 1.12)`, opacity: 1 },
          { offset: 0.76, transform: `translate3d(-50%, ${toY}px, 0) scale(1.04)`, opacity: 1 },
          { offset: 1, transform: `translate3d(-50%, ${toY}px, 0) scale(0.6)`, opacity: 0 },
        ],
        {
          duration: 580,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      )

      pillAnim.onfinish = () => {
        if (dockRef.current === nextDock) applyRestingState(nextDock)
      }

      pillAnimRef.current = pillAnim
      ballAnimRef.current = ballAnim
    },
    [applyRestingState, getDockY],
  )

  useLayoutEffect(() => {
    applyRestingState(dockRef.current)
  }, [applyRestingState])

  useEffect(() => {
    const onScroll = () => {
      if (inner || Date.now() < scrollLockUntilRef.current) return

      const y = window.scrollY
      if (y > 100 && dockRef.current !== "top") {
        animateDock("top")
      } else if (y <= 55 && dockRef.current !== "bottom") {
        animateDock("bottom")
      }

      if (y <= 55) {
        setActiveId("v2-hero")
        return
      }

      const sections = ["v2-hero", "v2-about", "v2-programme", "v2-photos", "v2-pillars", "v2-cases"]
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i])
        if (el && y + 260 >= el.offsetTop) {
          setActiveId(sections[i])
          break
        }
      }
    }

    const onResize = () => {
      if (pillAnimRef.current?.playState !== "running") {
        applyRestingState(dockRef.current)
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      pillAnimRef.current?.cancel()
      ballAnimRef.current?.cancel()
    }
  }, [animateDock, applyRestingState, inner])

  useEffect(() => {
    const sync = () => setUserPass(getSavedUserPass())
    window.addEventListener("rise-user-session-change", sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener("rise-user-session-change", sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [drawerOpen])

  const scrollToSection = (sectionId) => {
    if (inner) {
      navigate(sectionId === "v2-hero" ? "/" : `/#${sectionId}`)
      return
    }
    // Lock scroll spy for 900ms so smooth scrolling never fights the dock animation or active pill
    scrollLockUntilRef.current = Date.now() + 900
    setActiveId(sectionId)

    if (sectionId === "v2-hero") {
      animateDock("bottom")
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    animateDock("top")
    const targetEl = document.getElementById(sectionId)
    if (targetEl) {
      const targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0))
      window.scrollTo({ top: targetY, behavior: "smooth" })
    }
  }

  const closeDrawer = () => setDrawerOpen(false)

  return (
    <div ref={headRef} className="v2-head">
      <div aria-hidden="true" className={cn("v2-bar", hidden && "v2-nav-away")} />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
        <Link
          to="/"
          onClick={(e) => {
            e.preventDefault()
            scrollToSection("v2-hero")
          }}
          className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full v2-chrome border px-4 py-2 text-slate-950 shadow-sm backdrop-blur-md transition hover:border-slate-400"
        >
          <RiseMark size={24} />
          <span className="font-display text-base font-bold tracking-tight">RISE 2027</span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2.5">
          {inner ? null : (
            <button
              type="button"
              onClick={() => onSideChange(side === "ally" ? "adversary" : "ally")}
              aria-label={`Showing the ${side} side. Switch to ${side === "ally" ? "adversary" : "ally"}`}
              className="v2-chrome inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2.5 rounded-full border text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-md transition hover:border-slate-900 2xl:px-4"
            >
              <span aria-hidden="true" className="v2-disc" />
              <span className="hidden 2xl:inline">{side === "ally" ? "See adversary side" : "See ally side"}</span>
            </button>
          )}
          <Link
            to="/register?tab=pass"
            className="inline-flex items-center gap-2.5 rounded-full v2-chrome border p-1.5 text-sm xl:pr-2 xl:pl-4 font-semibold text-slate-800 shadow-sm backdrop-blur-md transition hover:border-slate-900"
            aria-label={userPass ? `Account: ${userPass.name}` : "Account"}
          >
            <span className="hidden xl:inline">{userPass ? userPass.name.split(/\s+/)[0] : "Account"}</span>
            <span className="relative grid h-8 w-8 place-items-center rounded-full bg-slate-950 text-white">
              <UserIcon size={15} />
              {userPass ? (
                <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
              ) : null}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            aria-controls="v2-drawer"
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full v2-chrome border text-slate-800 shadow-sm backdrop-blur-md transition hover:border-slate-900"
          >
            <span className="flex flex-col gap-[4px]">
              <span className={cn("block h-[2px] w-4 rounded bg-current transition", drawerOpen && "translate-y-[6px] rotate-45")} />
              <span className={cn("block h-[2px] w-4 rounded bg-current transition", drawerOpen && "opacity-0")} />
              <span className={cn("block h-[2px] w-4 rounded bg-current transition", drawerOpen && "-translate-y-[6px] -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      {/* GPU-composited Ball that glides between bottom and top */}
      <div ref={ballRef} aria-hidden="true" className="v2-gpu-ball hidden lg:block" />

      {/* GPU-composited Pill Navbar */}
      <nav ref={pillRef} aria-label="Main" inert={hidden} className={cn("v2-gpu-pill hidden lg:flex", hidden && "v2-nav-away")}>
        <div className="flex items-center gap-1 px-2.5">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                aria-current={pathname === item.to ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap transition xl:px-4",
                  pathname === item.to ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-2 text-sm xl:px-4 font-semibold whitespace-nowrap transition",
                  activeId === item.id
                    ? "bg-slate-950 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                )}
              >
                {item.label}
              </button>
            ),
          )}
        </div>
      </nav>

      <button
        type="button"
        aria-label="Close menu"
        onClick={closeDrawer}
        className={cn(
          "fixed inset-0 z-40 bg-[#1b1233]/40 backdrop-blur-[2px] transition",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id="v2-drawer"
        aria-label="Menu"
        className={cn(
          "fixed top-0 right-0 z-50 flex h-dvh w-[min(100%,310px)] flex-col overflow-y-auto border-l border-slate-200 bg-white px-5 pt-8 pb-8 transition-[translate,visibility] duration-300",
          drawerOpen ? "translate-x-0 shadow-2xl" : "invisible translate-x-full",
        )}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" onClick={closeDrawer} className="inline-flex items-center gap-2 text-slate-950">
            <RiseMark size={24} />
            <span className="font-display text-lg font-bold">RISE 2027</span>
          </Link>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close drawer"
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-slate-200 text-xl text-slate-600 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <div className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
              <UserIcon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              {userPass ? (
                <>
                  <p className="truncate font-display text-base font-bold text-slate-950">{userPass.name}</p>
                  <p className="truncate text-sm text-slate-600">
                    {userPass.registrationId}, {userPass.paymentConfirmed !== false ? "paid" : "payment pending"}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-sm font-bold text-slate-950">Your account</p>
                  <p className="text-sm text-slate-600">Sign in or register</p>
                </>
              )}
            </div>
          </div>

          <div className="mt-3.5 grid gap-2">
            {userPass ? (
              <>
                <Link
                  to="/register?tab=pass"
                  onClick={closeDrawer}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-3 text-[15px] font-semibold text-white hover:bg-indigo-700"
                >
                  <UserIcon size={16} /> My pass
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    saveUserSession(null)
                    setUserPass(null)
                    closeDrawer()
                  }}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 text-[15px] font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <LogOutIcon size={16} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register?tab=pass"
                  onClick={closeDrawer}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-3 text-[15px] font-semibold text-white hover:bg-indigo-700"
                >
                  <LogInIcon size={16} /> Open my pass
                </Link>
                <Link
                  to="/register"
                  onClick={closeDrawer}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[15px] font-semibold text-slate-800 hover:border-slate-900"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeDrawer}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  closeDrawer()
                  scrollToSection(item.id)
                }}
                className="cursor-pointer rounded-lg px-3 py-2.5 text-left text-base font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </button>
            ),
          )}
        </div>

        <div className="mt-auto space-y-2 border-t border-slate-200 pt-4">
          <Link
            to="/admin"
            onClick={closeDrawer}
            className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-100"
          >
            <ShieldIcon size={16} /> For organisers
          </Link>
        </div>
      </aside>
    </div>
  )
}
