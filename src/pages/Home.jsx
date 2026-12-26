import { useState } from "react"
import GalleryLightboxModal from "../components/modals/GalleryLightboxModal"
import InternshipModal from "../components/modals/InternshipModal"
import AboutSection from "../components/sections/AboutSection"
import FaqSection from "../components/sections/FaqSection"
import GallerySection from "../components/sections/GallerySection"
import HeroSection from "../components/sections/HeroSection"
import KeynoteSection from "../components/sections/KeynoteSection"
import ScheduleSection from "../components/sections/ScheduleSection"
import SponsorsSection from "../components/sections/SponsorsSection"
import WorkshopsSection from "../components/sections/WorkshopsSection"

export default function Home() {
  const [internshipsOpen, setInternshipsOpen] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState(null)

  return (
    <>
      <HeroSection onOpenInternships={() => setInternshipsOpen(true)} />
      <AboutSection />
      <KeynoteSection />
      <ScheduleSection />
      <WorkshopsSection />
      <GallerySection onSelectPhoto={setLightboxPhoto} />
      <FaqSection />
      <SponsorsSection />

      <InternshipModal open={internshipsOpen} onClose={() => setInternshipsOpen(false)} />
      <GalleryLightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
    </>
  )
}
