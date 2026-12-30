/**
 * Central editable site configuration for VISHWANATH-CHEMISTRY.
 */

export interface ExamOverviewMeta {
  slug: string;
  name: string;
  shortName: string;
  category: "ENGINEERING" | "MEDICAL" | "OLYMPIAD";
  subjects: string[];
  levelLabel: string;
  description: string;
}

export const SITE_CONFIG = {
  name: "VISHWANATH-CHEMISTRY",
  monogram: "VC",
  tagline: "Think first. Struggle productively. Master Chemistry.",
  description:
    "A pure Chemistry learning-first platform led by Vishwanath Maheshwary — built for JEE Main, JEE Advanced, NEET UG, and Chemistry Olympiads (NSEC & IOQC).",
  defaultTheme: "light" as const,
} as const;

export const EXAM_CATALOG: readonly ExamOverviewMeta[] = [
  {
    slug: "neet-ug",
    name: "NEET UG Chemistry",
    shortName: "NEET UG",
    category: "MEDICAL",
    subjects: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
    levelLabel: "Foundation / NEET Level",
    description:
      "NCERT-aligned conceptual and rapid-calculation Chemistry across Physical, Organic, and Inorganic branches.",
  },
  {
    slug: "jee-main",
    name: "JEE Main Chemistry",
    shortName: "JEE Main",
    category: "ENGINEERING",
    subjects: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
    levelLabel: "JEE Main Level",
    description:
      "Precision numericals, equilibrium, kinetics, periodic trends, and named organic reactions.",
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced Chemistry",
    shortName: "JEE Adv",
    category: "ENGINEERING",
    subjects: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
    levelLabel: "JEE Advanced Level",
    description:
      "Multi-concept Physical, Inorganic, and Organic problems trained with progressive hints and step-by-step derivations.",
  },
  {
    slug: "nsec",
    name: "National Standard Examination in Chemistry",
    shortName: "NSEC",
    category: "OLYMPIAD",
    subjects: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
    levelLabel: "Olympiad · NSEC",
    description:
      "National Olympiad-level Chemistry emphasizing physical intuition, spectroscopy, thermodynamics, and mechanisms.",
  },
  {
    slug: "ioqc",
    name: "Indian Olympiad Qualifier in Chemistry",
    shortName: "IOQC",
    category: "OLYMPIAD",
    subjects: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"],
    levelLabel: "Olympiad · IOQC",
    description:
      "Extended analytical and subjective Chemistry Olympiad problems with structured self-assessment rubrics.",
  },
] as const;

/**
 * Creator profile details.
 * Social links remain clean placeholders until handles/URLs are provided.
 */
export const CREATOR_PROFILE = {
  isConfigured: true,
  displayName: "Vishwanath Maheshwary",
  roleLabel: "Founder & Pioneer Chemistry Educator · 20+ Years of Experience",
  experienceBadge: "20+ Years Teaching",
  shortIntro:
    "A pioneer Chemistry teacher with over 20 years of experience mentoring students for India's toughest competitive examinations. Over the decades, he has taught countless learners — guiding loads of them into the IITs through deep conceptual clarity and disciplined problem solving.",
  motivation:
    "Built to replace rote answer-memorization with genuine chemical reasoning — giving every student structured hints, clear step-by-step derivations, and patient conceptual guidance.",
  photoUrl: "/images/vishwanath-maheshwary.jpg",
  highlights: [
    { label: "20+ Years", detail: "Teaching & mentoring experience" },
    { label: "Pioneer Educator", detail: "Pure Chemistry mastery" },
    { label: "IIT Selections", detail: "Guided countless students into IITs" },
  ],
  socials: [
    { platform: "YouTube", label: "Handle to be added", url: null as string | null },
    { platform: "LinkedIn", label: "Profile to be added", url: null as string | null },
    { platform: "X / Twitter", label: "Handle to be added", url: null as string | null },
  ],
} as const;
