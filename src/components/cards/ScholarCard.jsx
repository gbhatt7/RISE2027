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
      className="flex min-h-[24rem] flex-col p-5"
    >
      <div className="mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-md bg-[#f4f0f9] font-display text-2xl font-bold text-accent">
        {person.photo ? (
          <img src={person.portrait || assetUrl(person.photo)}
            loading="lazy" alt={person.name} className="h-full w-full object-cover" />
        ) : (
          person.initials || "?"
        )}
      </div>

      <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-ink">{person.name}</h3>
      <p className="mt-0.5 text-sm mb-3 text-muted">{person.role}</p>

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
                className="flex size-11 items-center justify-center rounded-full bg-[#f4f0f9] text-ink transition hover:bg-ink hover:text-white"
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
