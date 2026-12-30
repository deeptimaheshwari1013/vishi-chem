import type {
  DifficultyLevel,
  QuestionType,
} from "@/lib/domain/question-schemas";

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  MCQ_SINGLE: "Single Choice",
  MCQ_MULTI: "Multi-Select",
  NUMERICAL: "Numerical",
  ASSERTION_REASON: "Assertion–Reason",
  MATCH_FOLLOWING: "Match Following",
  SUBJECTIVE: "Subjective",
};

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; shortLabel: string; tone: "success" | "accent" | "hint" | "danger" }
> = {
  EASY: { label: "Level 1 · Easy (Foundation / NEET)", shortLabel: "Easy · Foundation", tone: "success" },
  MEDIUM: { label: "Level 2 · Medium (JEE Main)", shortLabel: "Medium · JEE Main", tone: "accent" },
  HARD: { label: "Level 3 · Hard (JEE Advanced)", shortLabel: "Hard · JEE Adv", tone: "hint" },
  OLYMPIAD: { label: "Level 4 · Olympiad (NSEC / IOQC)", shortLabel: "Olympiad", tone: "danger" },
};

export const EXAM_CATEGORY_LABELS = {
  MEDICAL: "Medical Entrance (NEET Chemistry)",
  ENGINEERING: "Engineering Entrance (JEE Chemistry)",
  OLYMPIAD: "Chemistry Olympiads (NSEC / IOQC)",
} as const;
