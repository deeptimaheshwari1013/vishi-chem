import type {
  AnswerKey,
  DifficultyLevel,
  QuestionOptions,
  QuestionType,
  ScoringConfig,
} from "@/lib/domain/question-schemas";
import type { SolutionStepDTO } from "@/lib/domain/solution-dsl";

/**
 * Shared DTO types for the Examination Hub and Question Bank.
 * Note: Stage 1 / List DTOs strictly omit `answerKey`, `hints`, and `solutionSteps`.
 */

export type DataSourceMode = "database" | "sandbox";

export interface TaxonomyTopic {
  slug: string;
  name: string;
}

export interface TaxonomyChapter {
  slug: string;
  name: string;
  subjectSlug: string;
  topics: TaxonomyTopic[];
}

export interface TaxonomySubject {
  slug: string;
  name: string;
  chapters: TaxonomyChapter[];
}

export interface TaxonomyExam {
  slug: string;
  name: string;
  shortName: string;
  category: "ENGINEERING" | "MEDICAL" | "OLYMPIAD";
  description: string;
  subjectSlugs: string[];
  questionCount: number;
  authenticPyqCount: number;
}

export interface TaxonomyTree {
  mode: DataSourceMode;
  exams: TaxonomyExam[];
  subjects: TaxonomySubject[];
  availableYears: number[];
}

export interface QuestionListItemDTO {
  id: string;
  publicCode: string;
  title: string | null;
  examSlug: string;
  examShortName: string;
  subjectSlug: string;
  subjectName: string;
  chapterSlug: string;
  chapterName: string;
  topics: { slug: string; name: string }[];
  examYear: number | null;
  paperLabel: string | null;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  promptMarkdown: string;
  scoringConfig: ScoringConfig;
  isAuthenticPyq: boolean;
  sourceName: string | null;
  sourceReference: string | null;
  licenseStatus: "AUTHORIZED" | "PUBLIC_EXAM_PAPER" | "ORIGINAL" | "PENDING_CHECK";
  hasVideo: boolean;
  hintCount: number;
  solutionStepCount: number;
}

export interface QuestionListFilters {
  exam?: string;
  subject?: string;
  chapter?: string;
  topic?: string;
  year?: number;
  difficulty?: DifficultyLevel;
  type?: QuestionType;
  authenticOnly?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface QuestionListResult {
  mode: DataSourceMode;
  items: QuestionListItemDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Full server-side record shape (used inside repositories & Milestone 4/5).
 * NEVER return this record directly from unauthenticated/Stage-1 API endpoints.
 */
export interface ServerQuestionRecord {
  id: string;
  publicCode: string;
  title: string | null;
  examSlug: string;
  examShortName: string;
  subjectSlug: string;
  subjectName: string;
  chapterSlug: string;
  chapterName: string;
  topics: { slug: string; name: string }[];
  examYear: number | null;
  paperLabel: string | null;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  promptMarkdown: string;
  options: QuestionOptions;
  answerKey: AnswerKey;
  scoringConfig: ScoringConfig;
  youtubeVideoId: string | null;
  youtubeStartSec: number | null;
  videoTitle: string | null;
  isAuthenticPyq: boolean;
  sourceName: string | null;
  sourceReference: string | null;
  licenseStatus: "AUTHORIZED" | "PUBLIC_EXAM_PAPER" | "ORIGINAL" | "PENDING_CHECK";
  attributionNote: string | null;
  status: "PUBLISHED";
  hints: {
    level: number;
    title: string;
    contentMarkdown: string;
    hintKind: "CONCEPT" | "PRINCIPLE" | "APPROACH" | "COMMON_PITFALL";
  }[];
  solutionSteps: SolutionStepDTO[];
}
