import { GALLERY_PHOTOS } from "../../config/site"
import Grid from "../ui/Grid"
import Section from "../ui/Section"

export default function GallerySection({ onSelectPhoto }) {
  return (
    <Section
      id="gallery"
      eyebrow="05 / Gallery"
      title="Glimpse of"
      accent="RISE"
      subtitle="Highlights from previous open house editions at IIIT-Bangalore"
    >
      <Grid cols="gallery" gap="sm">
        {GALLERY_PHOTOS.map((photo) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => onSelectPhoto(photo)}
            className={`group cursor-pointer overflow-hidden rounded-2xl border border-rule bg-panel transition hover:-translate-y-0.5 hover:shadow-lg ${
              photo.large ? "sm:col-span-2 lg:col-span-2" : ""
            }`}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              loading="lazy"
              className="aspect-[16/10] h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          </button>
        ))}
      </Grid>
    </Section>
  )
}
