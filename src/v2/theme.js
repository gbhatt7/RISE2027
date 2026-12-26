/**
 * RISE 2027 theme: "Is AI your ally or adversary?"
 * All theme copy for the site lives here, so wording can change without touching components.
 */

/**
 * The eight questions in the research model. `id` matches a 3D station in world/stations.js.
 * `scholars` are names from data/people.json whose own bio touches the question.
 */
export const STOPS = [
  {
    id: "paper",
    name: "Academic writing",
    situation: "AI writes the first draft of your thesis chapter.",
    ally: "Fluent English stops being the gate. A good idea from any classroom gets a fair reading.",
    adversary: "It can cite papers that don't exist, in the same confident voice as the ones that do.",
    lab: "Web Science Lab",
    scholars: ["Kanchan Kaur", "C Viswanath"],
  },
  {
    id: "review",
    name: "Peer review",
    situation: "AI reviews your paper before any human does.",
    ally: "You get detailed comments tonight, not in four months, and you can argue back.",
    adversary: "It rewards work that looks like past work. The strange, important idea scores lowest.",
    lab: "Scalable Data Science and AI (ScaDS.ai) Lab",
    scholars: ["Sayak Chowdhury", "Viriyala Venkata Satya Satvik"],
  },
  {
    id: "compute",
    name: "Compute",
    situation: "Your experiment needs a month of GPU time.",
    ally: "It can search millions of possibilities that no lab could test by hand.",
    adversary: "It draws power and cooling that others need, for a result you may not be able to explain.",
    lab: "Intelligent Hardware Systems Lab",
    scholars: ["Phani Pavan K", "Arun M"],
  },
  {
    id: "xray",
    name: "Medical imaging",
    situation: "AI reads your chest X-ray before any doctor does.",
    ally: "It is as alert at 4 am as at 9 am, and it can pull one urgent scan out of a queue of hundreds.",
    adversary: "When it misses something, who answers for it? And were patients like you in its training data?",
    lab: "E-Health Research Center",
    scholars: ["Sayak Chowdhury"],
  },
  {
    id: "robot",
    name: "Automation",
    situation: "A robot learns a job by watching the worker who does it.",
    ally: "It can take over the heavy, repetitive lifting that injures people.",
    adversary: "He trained his own replacement, and nobody paid him as a teacher.",
    lab: "Robotics Studio",
    scholars: ["Kushagra Mehrotra", "Prateeth Rao"],
  },
  {
    id: "camera",
    name: "Surveillance",
    situation: "Cameras on campus recognise how people move and behave.",
    ally: "They can notice a fall in an empty corridor and call for help within seconds.",
    adversary: "The same footage shows who you sit with and how long you stay. Did you agree to that?",
    lab: "Multimodal Perception Lab",
    scholars: ["Reijul Sachdev", "Ankit Gahlawat"],
  },
  {
    id: "voice",
    name: "Public services",
    situation: "A voice assistant replaces the paper form at a government office.",
    ally: "Someone who cannot read the form can now speak it, in her own language.",
    adversary: "If it mishears her accent, she is turned away by a machine that can't explain why.",
    lab: "Speech Lab",
    scholars: ["Asilata Karandikar", "Aparna Sharma"],
  },
  {
    id: "partner",
    name: "Research practice",
    situation: "AI becomes the partner you test every idea on.",
    ally: "It never tires of your questions, and it will play the other side until your argument holds.",
    adversary: "Let it make every move and you stop learning the game.",
    lab: "Stochastic Control Lab (SCL)",
    scholars: ["Suhan Roy", "Ashashree Sarma"],
  },
]

export const CALL_LABEL = { ally: "Ally", adversary: "Adversary", depends: "It depends" }

/** What each kind of visitor can do at RISE. Drawn from the event programme. */
export const AUDIENCES = [
  {
    id: "industry",
    scene: "robot",
    label: "Industry",
    title: "See research you can build with",
    points: [
      ["20+ labs open for the day", "From radar sensing and robotics to custom AI hardware and digital health.", "/labs"],
      ["Keynote from Google DeepMind", "Anand Rangarajan, VP Engineering, at 10:30 am.", "#v2-mission"],
      ["80+ research posters", "Meet the MS and PhD scholars behind the work, 2:30 to 4:00 pm.", "/people"],
    ],
  },
  {
    id: "academia",
    scene: "review",
    label: "Academia",
    title: "Compare notes with scholars and faculty",
    points: [
      ["Six department sessions", "AI-DS, CSE, ECE, CAS, DHSS and CPE, from 11:45 am.", "#v2-programme"],
      ["80+ research posters", "Ongoing MS and PhD work, presented by the scholars themselves.", "/people"],
      ["Research overview", "The Director and the Dean (R&D) on where IIIT-Bangalore is heading, 10:00 am.", "#v2-programme"],
    ],
  },
  {
    id: "students",
    scene: "partner",
    label: "Students",
    title: "Find out if research is for you",
    points: [
      ["28+ summer internships", "Summer research with IIIT-Bangalore labs. See how to apply.", "internships"],
      ["MS by Research and PhD", "Admission pathways, presented during the open house.", "internships"],
      ["Talk to scholars", "Find people by topic or supervisor before you arrive.", "/people"],
    ],
  },
]

/** Topic filters for the scholars directory, matched against each scholar's own bio. */
export const TOPICS = [
  { id: "ai", label: "AI and learning", match: /\bAI\b|machine learning|\bML\b|LLM|foundation model|representation learning|neural/i },
  { id: "vision", label: "Vision and robotics", match: /vision|robot|LiDAR|point cloud|remote sensing|autonomous driving|eye tracking/i },
  { id: "hardware", label: "Hardware and networks", match: /VLSI|neuromorphic|\bposit\b|radar|wireless|IoT|network slicing|hardware|5G|6G/i },
  { id: "society", label: "People and society", match: /gender|public policy|journalism|fact-check|learner|learning sciences|privacy|pedagog|societ/i },
  { id: "systems", label: "Complex systems and software", match: /complex systems|turbulen|dynamics of|polymers|software (sustainab|engineering and)|mechanical models/i },
]

/** Two readings of each research pillar, keyed by pillar title. */
export const PILLAR_READINGS = {
  "AI & Data Science": {
    ally: "Speech tools that understand Indian languages open services to people who were left out.",
    adversary: "A model can sound certain in every language and still be wrong in all of them.",
  },
  "Systems & Hardware": {
    ally: "Radar can follow a patient's breathing without a wire or a camera.",
    adversary: "A sensor that reads breathing through a blanket can read it without consent.",
  },
  "Society & Policy": {
    ally: "Open digital identity lets people prove who they are and claim what they are owed.",
    adversary: "Being missing from the system can start to mean being missing altogether.",
  },
}

/** One question to bring to each workshop, in the same order as data/workshops.js. */
export const WORKSHOP_QUESTIONS = [
  "Which AI result do you trust least, and why?",
  "What should a computer scientist refuse to build?",
  "If walls can steer signals, who decides where they point?",
  "Can AI discover something it cannot explain?",
  "Who gets left out when identity goes digital?",
  "Which skills are worth learning if AI can do the rest?",
]
