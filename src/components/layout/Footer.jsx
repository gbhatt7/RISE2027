import { Link } from "react-router-dom"
import { EXTERNAL_LINKS, FOOTER_QUICK_LINKS } from "../../config/site"
import Container from "../ui/Container"
import Grid from "../ui/Grid"
import { ExternalIcon, RiseMark } from "../ui/Icons"

export default function Footer() {
  return (
    <footer className="border-t border-rule bg-[#eee9f3]">
      <Container className="px-5 py-14 sm:px-8">
        <Grid cols="footer" gap="xl">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 text-ink">
              <RiseMark size={28} />
              <span className="font-display text-xl font-bold tracking-[-0.03em]">RISE 2027</span>
            </Link>
            <p className="mt-3 text-sm font-medium text-muted">
              Research, Innovation, Society & Entrepreneurship
            </p>
            <p className="mt-1.5 text-sm text-muted/85">
              International Institute of Information Technology Bangalore
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
              Explore
            </h4>
            <div className="flex flex-col gap-1">
              {FOOTER_QUICK_LINKS.map((link) => (
                <Link key={link.to} to={link.to} className="py-1 text-sm text-muted transition hover:text-accent">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase">
              Contact
            </h4>
            <p className="text-sm leading-relaxed text-muted">
              26/C, Electronics City
              <br />
              Hosur Road, Bengaluru
              <br />
              Karnataka 560100
            </p>
            <a
              href={`mailto:${EXTERNAL_LINKS.contactEmail}`}
              className="mt-2.5 inline-block text-sm font-medium text-accent hover:underline"
            >
              {EXTERNAL_LINKS.contactEmail}
            </a>
            <br />
            <a
              href={EXTERNAL_LINKS.iiitbWebsite}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-sm text-muted hover:text-accent"
            >
              www.iiitb.ac.in <ExternalIcon size={14} />
            </a>
          </div>
        </Grid>
      </Container>
      <div className="border-t border-rule px-5 py-5 text-center text-xs text-muted">
        © 2027 IIIT-Bangalore · RISE Open House · Sunday, March 14, 2027
      </div>
    </footer>
  )
}
