import { assetUrl, externalHref } from "../../utils"
import Box from "../ui/Box"
import { SocialIcon } from "../ui/Icons"

/** Reusable research scholar directory card. */
export default function ScholarCard({ person, onReadMore }) {
  return (
    <Box
      as="article"
      variant="glass"
      padding="none"
      interactive
      className="flex min-h-[26rem] flex-col items-center px-5 py-7 text-center"
    >
      <div className="mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#c7b3e4] bg-[#ded1ec] font-display text-2xl font-bold text-accent">
        {person.photo ? (
          <img src={assetUrl(person.photo)} alt={person.name} className="h-full w-full object-cover" />
        ) : (
          person.initials || "?"
        )}
      </div>

      <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">{person.name}</h3>
      <p className="mt-0.5 text-sm font-medium text-accent">{person.role}</p>
      <p className="mt-0.5 mb-3 font-mono text-[11px] tracking-wider text-muted uppercase">{person.department}</p>

      {person.about ? (
        <div className="mb-4 w-full flex-1 text-left">
          <p className="line-clamp-5 text-[0.84rem] leading-relaxed text-muted">{person.about}</p>
          {person.about.length > 165 ? (
            <button
              type="button"
              className="mt-1.5 cursor-pointer text-xs font-semibold text-accent hover:underline"
              onClick={() => onReadMore(person)}
            >
              Read more ›
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {person.links ? (
        <div className="mt-auto flex gap-2.5">
          {Object.entries(person.links).map(([type, url]) => {
            const icon = <SocialIcon type={type} />
            if (!url || !icon) return null
            return (
              <a
                key={type}
                href={type === "email" ? `mailto:${url}` : externalHref(url)}
                title={type}
                aria-label={`${person.name} ${type}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-rule bg-paper text-muted transition hover:border-accent hover:bg-[#eee6f8] hover:text-accent"
              >
                {icon}
              </a>
            )
          })}
        </div>
      ) : null}
    </Box>
  )
}
