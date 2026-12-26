import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import Footer from "./Footer"
import Navbar from "./Navbar"

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = window.setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 60)
      return () => window.clearTimeout(id)
    }
    window.scrollTo(0, 0)
    return undefined
  }, [pathname, hash])

  return null
}

/** Shared application shell wrapping navigation, routed content, and footer. */
export default function Layout({ children }) {
  return (
    <div className="page-mesh min-h-svh text-ink">
      <ScrollManager />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  )
}
