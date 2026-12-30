/**
 * Central editable site configuration.
 * All branding and creator details are intentionally clean placeholders
 * until supplied by the creator (via Admin CMS SiteProfile in Milestone 9
 * or directly in this config).
 */

export interface ExamOverviewMeta {
  slug: string;
  name: string;
  shortName: string;
  category: "ENGINEERING" | "MEDICAL" | "OLYMPIAD";
  subjects: string[];
  description: string;
}

export const SITE_CONFIG = {
  name: "Vishwanath Chemistry",
  monogram: "VC",
  tagline: "Think first. Struggle productively. Master the concept.",
  description:
    "A learning-first competitive examination platform led by Vishwanath Maheshwary — built for JEE Main, JEE Advanced, NEET UG, and national Science Olympiads (NSEC, IOQC, and beyond).",
  defaultTheme: "light" as const,
} as const;

export const EXAM_CATALOG: readonly ExamOverviewMeta[] = [
  {
    slug: "jee-main",
    name: "JEE Main",
    shortName: "JEE Main",
    category: "ENGINEERING",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    description:
      "Authentic previous-year questions focused on speed, conceptual clarity, and numerical precision.",
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced",
    shortName: "JEE Adv",
    category: "ENGINEERING",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    description:
      "Multi-concept and higher-order problems trained through progressive hints and animated derivations.",
  },
  {
    slug: "neet-ug",
    name: "NEET UG",
    shortName: "NEET UG",
    category: "MEDICAL",
    subjects: ["Physics", "Chemistry", "Biology"],
    description:
      "Concept-driven practice across Physics, Chemistry, and Biology with visual process walkthroughs.",
  },
  {
    slug: "nsec",
    name: "National Standard Examination in Chemistry",
    shortName: "NSEC",
    category: "OLYMPIAD",
    subjects: ["Chemistry"],
    description:
      "Olympiad-level Chemistry problems emphasizing physical intuition, mechanisms, and analytical rigor.",
  },
  {
    slug: "ioqc",
    name: "Indian Olympiad Qualifier in Chemistry",
    shortName: "IOQC",
    category: "OLYMPIAD",
    subjects: ["Chemistry"],
    description:
      "Extended subjective and multi-stage Olympiad problems with structured self-assessment rubrics.",
  },
] as const;

/**
 * Creator profile details.
 * Social links remain clean placeholders until handles/URLs are provided.
 */
export const CREATOR_PROFILE = {
  isConfigured: true,
  displayName: "Vishwanath Maheshwary",
  roleLabel: "Founder & Pioneer Educator · 20+ Years of Experience",
  experienceBadge: "20+ Years Teaching",
  shortIntro:
    "A pioneer teacher with over 20 years of experience mentoring students for India's toughest competitive examinations. Over the decades, he has taught countless learners — guiding loads of them into the IITs through deep conceptual clarity and disciplined problem solving.",
  motivation:
    "Built to replace rote answer-memorization with genuine thinking — giving every student structured hints, clear step-by-step derivations, and patient conceptual guidance.",
  photoUrl: "/images/vishwanath-maheshwary.jpg",
  highlights: [
    { label: "20+ Years", detail: "Teaching & mentoring experience" },
    { label: "Pioneer Educator", detail: "Trusted by generations of learners" },
    { label: "IIT Selections", detail: "Guided countless students into IITs" },
  ],
  socials: [
    { platform: "YouTube", label: "Handle to be added", url: null as string | null },
    { platform: "LinkedIn", label: "Profile to be added", url: null as string | null },
    { platform: "X / Twitter", label: "Handle to be added", url: null as string | null },
  ],
} as const;
