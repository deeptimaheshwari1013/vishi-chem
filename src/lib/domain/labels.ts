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
  { label: string; tone: "success" | "accent" | "hint" | "danger" }
> = {
  EASY: { label: "Easy", tone: "success" },
  MEDIUM: { label: "Medium", tone: "accent" },
  HARD: { label: "Hard", tone: "hint" },
  OLYMPIAD: { label: "Olympiad", tone: "danger" },
};

export const EXAM_CATEGORY_LABELS = {
  ENGINEERING: "Engineering Entrance",
  MEDICAL: "Medical Entrance",
  OLYMPIAD: "Science Olympiads",
} as const;
