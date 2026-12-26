import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import V2Footer from "../../v2/V2Footer"
import V2Navbar from "../../v2/V2Navbar"
import "../../v2/v2.css"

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

/** Shell for the inner pages, sharing the home page's header and footer. */
export default function Layout({ children }) {
  return (
    <div className="v2-page v2-day min-h-svh">
      <ScrollManager />
      <V2Navbar inner />
      <main>{children}</main>
      <V2Footer />
    </div>
  )
}
