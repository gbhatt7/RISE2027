import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { getSavedUserPass, saveUserSession } from "../services/registrationService"
import { cn } from "../utils"
import { LogInIcon, LogOutIcon, RiseMark, ShieldIcon, UserIcon } from "../components/ui/Icons"

const NAV_ITEMS = [
  { id: "v2-hero", label: "Home" },
  { id: "v2-mission", label: "About" },
  { id: "v2-pillars", label: "Research" },
  { id: "v2-programme", label: "Schedule" },
  { to: "/people", label: "Scholars" },
  { to: "/labs", label: "Labs" },
]

export default function V2Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [userPass, setUserPass] = useState(() => getSavedUserPass())
  const [activeId, setActiveId] = useState("v2-hero")

  const pillRef = useRef(null)
  const ballRef = useRef(null)
  const pillAnimRef = useRef(null)
  const ballAnimRef = useRef(null)
  const dockRef = useRef(typeof window !== "undefined" && window.scrollY > 100 ? "top" : "bottom")
  const scrollLockUntilRef = useRef(0)

  const getDockY = useCallback((dock) => {
    if (dock === "top") return 16
    return Math.max(16, (typeof window !== "undefined" ? window.innerHeight : 800) - 80)
  }, [])

  const applyRestingState = useCallback(
    (dock) => {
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
      if (Date.now() < scrollLockUntilRef.current) return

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

      const sections = ["v2-hero", "v2-mission", "v2-pillars", "v2-programme"]
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(sections[i])
        if (el && y + 200 >= el.offsetTop) {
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
  }, [animateDock, applyRestingState])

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
      const targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 82)
      window.scrollTo({ top: targetY, behavior: "smooth" })
    }
  }

  const closeDrawer = () => setDrawerOpen(false)

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
        <Link
          to="/v2"
          onClick={(e) => {
            e.preventDefault()
            scrollToSection("v2-hero")
          }}
          className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white/95 px-4 py-2 text-slate-950 shadow-sm backdrop-blur-md transition hover:border-slate-400"
        >
          <RiseMark size={24} />
          <span className="font-display text-base font-bold tracking-tight">RISE 2027</span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <Link
            to="/register?tab=pass"
            className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white/95 py-1.5 pr-2 pl-4 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-md transition hover:border-slate-900"
          >
            <span className="hidden sm:inline">{userPass ? userPass.name.split(/\s+/)[0] : "Account"}</span>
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
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-slate-200/90 bg-white/95 text-slate-800 shadow-sm backdrop-blur-md transition hover:border-slate-900"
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
      <div ref={ballRef} aria-hidden="true" className="v2-gpu-ball hidden md:block" />

      {/* GPU-composited Pill Navbar */}
      <nav ref={pillRef} aria-label="V2 Morphing Navigation" className="v2-gpu-pill hidden md:flex">
        <div className="flex items-center gap-1.5 px-2.5">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition",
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
          "fixed inset-0 z-40 bg-slate-950/30 backdrop-blur-[2px] transition",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        id="v2-drawer"
        aria-label="V2 Navigation Drawer"
        className={cn(
          "fixed top-0 right-0 z-50 flex h-dvh w-[min(100%,310px)] flex-col overflow-y-auto border-l border-slate-200 bg-white px-5 pt-8 pb-8 shadow-2xl transition-transform duration-300",
          drawerOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link to="/v2" onClick={closeDrawer} className="inline-flex items-center gap-2 text-slate-950">
            <RiseMark size={24} />
            <span className="font-display text-lg font-bold">RISE 2027</span>
          </Link>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close drawer"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
              <UserIcon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              {userPass ? (
                <>
                  <p className="truncate font-display text-sm font-bold text-slate-950">{userPass.name}</p>
                  <p className="truncate font-mono text-[11px] text-indigo-600">
                    {userPass.registrationId} · {userPass.paymentConfirmed !== false ? "Paid" : "Pending"}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-sm font-bold text-slate-950">Participant Account</p>
                  <p className="text-xs text-slate-500">Login or register for RISE 2027</p>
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
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <UserIcon size={14} /> My Profile &amp; Pass
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    saveUserSession(null)
                    setUserPass(null)
                    closeDrawer()
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <LogOutIcon size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register?tab=pass"
                  onClick={closeDrawer}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-slate-950 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <LogInIcon size={14} /> Login to My Pass
                </Link>
                <Link
                  to="/register"
                  onClick={closeDrawer}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:border-slate-900"
                >
                  Register Now
                </Link>
              </>
            )}
          </div>
        </div>

        <p className="mb-2 px-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
          Explore
        </p>
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeDrawer}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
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
                className="cursor-pointer rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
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
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <ShieldIcon size={15} /> Admin Mode
          </Link>
          <Link
            to="/"
            onClick={closeDrawer}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-slate-900"
          >
            <span>Switch to Classic V1</span>
            <span>→</span>
          </Link>
        </div>
      </aside>
    </>
  )
}
