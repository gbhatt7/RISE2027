export const EVENT_DATE = new Date("March 14, 2027 09:00:00").getTime()
export const EVENT_DATE_LABEL = "14 March 2027"
export const EVENT_DATE_LONG = "Sunday, March 14, 2027"
export const EVENT_VENUE_LABEL = "IIIT-Bangalore Campus"
export const REGISTRATION_FEE = 99
/** UPI ID that receives the fee, e.g. "rise@okaxis". Leave empty until it is confirmed: nothing is shown. */
export const PAYMENT_UPI_ID = ""

export const EXTERNAL_LINKS = {
  calendar:
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=RISE+2027+Open+House&dates=20270314T033000Z/20270314T123000Z&details=Research,+Innovation,+Society+%26+Entrepreneurship+open+house+event.&location=IIIT-Bangalore",
  map: "https://maps.app.goo.gl/cZK3pU5v3Tz4WcGn8",
  iiitbWebsite: "https://www.iiitb.ac.in",
  iiitbMsr: "https://www.iiitb.ac.in/ms-by-research-scholars",
  iiitbPhd: "https://www.iiitb.ac.in/research-scholars",
  iiitbIntegratedPhd: "https://www.iiitb.ac.in/integrated-phd-scholars",
  summerInternship: "https://iiitb.ac.in/summer-internship",
  msPhdAdmissions: "https://iiitb.ac.in/courses/master-of-science-by-researchdoctor-of-philosophy",
  contactEmail: "rise@iiitb.ac.in",
}

// Register is intentionally omitted from the top navbar and placed in the Hero & Hamburger Menu
export const NAV_PAGE_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/people", label: "People" },
  { to: "/labs", label: "Our Labs" },
]

export const NAV_SECTION_LINKS = [
  { to: "/#v2-about", label: "About" },
  { to: "/#v2-programme", label: "Programme" },
  { to: "/#v2-programme", label: "Workshops" },
  { to: "/#v2-about", label: "Gallery" },
  { to: "/#v2-visit", label: "FAQ" },
]

export const FOOTER_QUICK_LINKS = [
  { to: "/", label: "Home" },
  { to: "/register", label: "Register" },
  { to: "/#v2-programme", label: "Programme" },
  { to: "/#v2-programme", label: "Workshops" },
  { to: "/labs", label: "Our Labs" },
  { to: "/people", label: "People" },
  { to: "/admin", label: "Admin Mode" },
]

export const ABOUT_STATS = [
  { value: "20+", label: "Research Labs" },
  { value: "500+", label: "Participants" },
  { value: "80+", label: "Research Posters" },
]

export const HERO_SHORTCUTS = [
  { to: "/#v2-programme", number: "01", title: "Programme", text: "Keynote and schedule" },
  { to: "/#v2-programme", number: "02", title: "Workshops", text: "Six research tracks" },
  { to: "/labs", number: "03", title: "Research Labs", text: "20+ centres & labs" },
]

export const KEYNOTE_SPEAKER = {
  name: "Anand Rangarajan",
  role: "VP Engineering, Google DeepMind",
  photo: "/assets/sponsors/speaker_image.jpeg",
  bio: `Mr. Anand joined Google in 2008 (Gmail Ads, YouTube) and moved to Bangalore in 2013 to lead Enterprise, Search, and Google Pay teams. Now focused on large-scale AI, his background includes networking and the acquisition of Sahasra Networks by Cypress. An IIT Madras and Stanford alum, he enjoys chess, running, puzzles, Sanskrit, and classical music. He and his cofounder also nurture their two "startups" (aged 17 & 14).`,
  tags: ["AI Research", "Innovation", "Technology Leadership"],
}

export const GALLERY_PHOTOS = [
  { src: "/assets/glimpse/pic1.jpg", alt: "RISE Auditorium Keynote", large: true },
  { src: "/assets/glimpse/pic2.jpg", alt: "RISE Poster Session" },
  { src: "/assets/glimpse/pic3.jpg", alt: "RISE Poster Session" },
  { src: "/assets/glimpse/pic4.jpg", alt: "RISE Poster Session" },
  { src: "/assets/glimpse/pic5.jpg", alt: "RISE Poster Session" },
  { src: "/assets/glimpse/pic6.jpg", alt: "RISE Poster Session" },
  { src: "/assets/glimpse/pic7.jpg", alt: "RISE Workshop Demo" },
  { src: "/assets/glimpse/pic8.jpg", alt: "RISE Workshop Demo" },
  { src: "/assets/glimpse/pic9.jpg", alt: "RISE Networking Session" },
  { src: "/assets/glimpse/pic10.jpg", alt: "RISE Registration Desk" },
  { src: "/assets/glimpse/pic11.jpg", alt: "RISE Research Demo" },
]

export const DESIGNATION_OPTIONS = [
  { value: "student", label: "Student", description: "UG, PG or PhD" },
  { value: "academia", label: "Academia", description: "Faculty or researcher" },
  { value: "industry", label: "Industry", description: "Company or startup" },
]

export const STUDENT_DEGREES = [
  { value: "UG", label: "Undergraduate (B.Tech, B.E., B.Sc)" },
  { value: "PG", label: "Postgraduate (M.Tech, M.S., M.Sc, MCA)" },
  { value: "PhD", label: "PhD scholar" },
]

export const SPECIALIZATION_SUGGESTIONS = [
  "Computer Science & Engineering",
  "Artificial Intelligence & Data Science",
  "Electronics & Communication Engineering",
  "VLSI & Embedded Systems",
  "Digital Society & Public Policy",
  "Mathematics & Computing",
  "Software Engineering",
  "Cybersecurity & Networking",
]

export const PAYMENT_METHODS = [
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "netbanking", label: "Net banking" },
]
