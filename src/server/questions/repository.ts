import type { Prisma } from "@prisma/client";
import { getServerEnv } from "@/server/config/env";
import { prisma } from "@/server/db/client";
import type {
  QuestionListFilters,
  QuestionListItemDTO,
  QuestionListResult,
  ServerQuestionRecord,
  TaxonomyTree,
} from "@/lib/domain/question-bank-types";
import type { ScoringConfig } from "@/lib/domain/question-schemas";
import {
  SANDBOX_EXAMS,
  SANDBOX_QUESTIONS,
  SANDBOX_SUBJECTS,
} from "./sandbox-data";
import {
  VARIANTS_PER_TEMPLATE,
  filterChemTemplates,
  generateQuestionSlice,
  resolveGeneratedQuestionById,
} from "./chem-generator";

/**
 * Safe projection mapper — strips `answerKey`, `hints`, and `solutionSteps`
 * so Stage 1 / catalog payloads can never leak answers to the client.
 */
function toListItemDTO(record: ServerQuestionRecord): QuestionListItemDTO {
  return {
    id: record.id,
    publicCode: record.publicCode,
    title: record.title,
    examSlug: record.examSlug,
    examShortName: record.examShortName,
    subjectSlug: record.subjectSlug,
    subjectName: record.subjectName,
    chapterSlug: record.chapterSlug,
    chapterName: record.chapterName,
    topics: record.topics,
    examYear: record.examYear,
    paperLabel: record.paperLabel,
    questionType: record.questionType,
    difficulty: record.difficulty,
    promptMarkdown: record.promptMarkdown,
    scoringConfig: record.scoringConfig,
    isAuthenticPyq: record.isAuthenticPyq,
    sourceName: record.sourceName,
    sourceReference: record.sourceReference,
    licenseStatus: record.licenseStatus,
    hasVideo: Boolean(record.youtubeVideoId),
    hintCount: record.hints.length,
    solutionStepCount: record.solutionSteps.length,
  };
}

function hasDatabaseUrl(): boolean {
  return Boolean(getServerEnv().DATABASE_URL);
}

/**
 * Loads the full exam → subject → chapter → topic tree with live counts.
 */
export async function getTaxonomyTree(): Promise<TaxonomyTree> {
  if (!hasDatabaseUrl()) {
    const exams = SANDBOX_EXAMS.map((exam) => {
      const curated = SANDBOX_QUESTIONS.filter((q) => q.examSlug === exam.slug);
      const genTemplates = filterChemTemplates({ exam: exam.slug });
      const genCount = genTemplates.length * VARIANTS_PER_TEMPLATE;
      return {
        ...exam,
        questionCount: curated.length + genCount,
        authenticPyqCount: curated.filter((q) => q.isAuthenticPyq).length,
      };
    });

    const years = Array.from(
      new Set(
        SANDBOX_QUESTIONS.map((q) => q.examYear).filter(
          (y): y is number => y !== null,
        ),
      ),
    ).sort((a, b) => b - a);

    return {
      mode: "sandbox",
      exams,
      subjects: SANDBOX_SUBJECTS,
      availableYears: years,
    };
  }

  const [dbExams, dbSubjects, yearRows, authenticCounts] = await Promise.all([
    prisma.exam.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        examSubjects: {
          orderBy: { sortOrder: "asc" },
          include: { subject: { select: { slug: true } } },
        },
        _count: {
          select: {
            questions: { where: { status: "PUBLISHED" } },
          },
        },
      },
    }),
    prisma.subject.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        chapters: {
          orderBy: { sortOrder: "asc" },
          include: {
            topics: { orderBy: { sortOrder: "asc" } },
          },
        },
      },
    }),
    prisma.question.findMany({
      where: { status: "PUBLISHED", examYear: { not: null } },
      distinct: ["examYear"],
      select: { examYear: true },
      orderBy: { examYear: "desc" },
    }),
    prisma.question.groupBy({
      by: ["examId"],
      where: { status: "PUBLISHED", isAuthenticPyq: true },
      _count: { _all: true },
    }),
  ]);

  const authenticMap = new Map(
    authenticCounts.map((row) => [row.examId, row._count._all]),
  );

  return {
    mode: "database",
    exams: dbExams.map((exam) => ({
      slug: exam.slug,
      name: exam.name,
      shortName: exam.shortName,
      category: exam.category,
      description: exam.description ?? "",
      subjectSlugs: exam.examSubjects.map((es) => es.subject.slug),
      questionCount: exam._count.questions,
      authenticPyqCount: authenticMap.get(exam.id) ?? 0,
    })),
    subjects: dbSubjects.map((sub) => ({
      slug: sub.slug,
      name: sub.name,
      chapters: sub.chapters.map((ch) => ({
        slug: ch.slug,
        name: ch.name,
        subjectSlug: sub.slug,
        topics: ch.topics.map((t) => ({ slug: t.slug, name: t.name })),
      })),
    })),
    availableYears: yearRows
      .map((r) => r.examYear)
      .filter((y): y is number => y !== null),
  };
}

/**
 * Faceted, paginated question bank query returning strictly Stage-1 safe DTOs.
 */
export async function listQuestions(
  filters: QuestionListFilters,
): Promise<QuestionListResult> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, filters.pageSize ?? 12));

  if (!hasDatabaseUrl()) {
    const searchLower = filters.search?.trim().toLowerCase() ?? "";

    const curatedMatches = SANDBOX_QUESTIONS.filter((q) => {
      if (filters.exam && q.examSlug !== filters.exam) return false;
      if (filters.subject && q.subjectSlug !== filters.subject) return false;
      if (filters.chapter && q.chapterSlug !== filters.chapter) return false;
      if (
        filters.topic &&
        !q.topics.some((t) => t.slug === filters.topic)
      ) {
        return false;
      }
      if (filters.year !== undefined && q.examYear !== filters.year) return false;
      if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
      if (filters.type && q.questionType !== filters.type) return false;
      if (filters.authenticOnly && !q.isAuthenticPyq) return false;
      if (searchLower) {
        const haystack = [
          q.publicCode,
          q.title ?? "",
          q.promptMarkdown,
          q.chapterName,
          q.subjectName,
          q.examShortName,
          ...q.topics.map((t) => t.name),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(searchLower)) return false;
      }
      return true;
    });

    // Parametric Chemistry Practice Engine (honestly tagged isAuthenticPyq: false)
    const genTemplates =
      filters.authenticOnly || filters.year !== undefined
        ? []
        : filterChemTemplates({
            exam: filters.exam,
            subject: filters.subject,
            chapter: filters.chapter,
            topic: filters.topic,
            difficulty: filters.difficulty,
            type: filters.type,
            search: filters.search,
          });

    const genTotal = genTemplates.length * VARIANTS_PER_TEMPLATE;
    const total = curatedMatches.length + genTotal;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const startOffset = (safePage - 1) * pageSize;

    const curatedSlice = curatedMatches.slice(
      startOffset,
      startOffset + pageSize,
    );
    const remaining = pageSize - curatedSlice.length;
    const genOffset = Math.max(0, startOffset - curatedMatches.length);
    const genSlice =
      remaining > 0 ? generateQuestionSlice(genTemplates, genOffset, remaining) : [];

    return {
      mode: "sandbox",
      items: [...curatedSlice, ...genSlice].map(toListItemDTO),
      total,
      page: safePage,
      pageSize,
      totalPages,
    };
  }

  const where: Prisma.QuestionWhereInput = {
    status: "PUBLISHED",
    ...(filters.exam ? { exam: { slug: filters.exam } } : {}),
    ...(filters.subject ? { subject: { slug: filters.subject } } : {}),
    ...(filters.chapter ? { primaryChapter: { slug: filters.chapter } } : {}),
    ...(filters.topic
      ? { topics: { some: { topic: { slug: filters.topic } } } }
      : {}),
    ...(filters.year !== undefined ? { examYear: filters.year } : {}),
    ...(filters.difficulty ? { difficulty: filters.difficulty } : {}),
    ...(filters.type ? { questionType: filters.type } : {}),
    ...(filters.authenticOnly ? { isAuthenticPyq: true } : {}),
    ...(filters.search?.trim()
      ? {
          OR: [
            { publicCode: { contains: filters.search.trim(), mode: "insensitive" } },
            { title: { contains: filters.search.trim(), mode: "insensitive" } },
            {
              promptMarkdown: {
                contains: filters.search.trim(),
                mode: "insensitive",
              },
            },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.question.count({ where }),
    prisma.question.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: [{ examYear: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        publicCode: true,
        title: true,
        examYear: true,
        paperLabel: true,
        questionType: true,
        difficulty: true,
        promptMarkdown: true,
        scoringConfigJson: true,
        isAuthenticPyq: true,
        sourceName: true,
        sourceReference: true,
        licenseStatus: true,
        youtubeVideoId: true,
        exam: { select: { slug: true, shortName: true } },
        subject: { select: { slug: true, name: true } },
        primaryChapter: { select: { slug: true, name: true } },
        topics: {
          select: { topic: { select: { slug: true, name: true } } },
        },
        _count: { select: { hints: true, solutionSteps: true } },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    mode: "database",
    items: rows.map((row) => ({
      id: row.id,
      publicCode: row.publicCode,
      title: row.title,
      examSlug: row.exam.slug,
      examShortName: row.exam.shortName,
      subjectSlug: row.subject.slug,
      subjectName: row.subject.name,
      chapterSlug: row.primaryChapter.slug,
      chapterName: row.primaryChapter.name,
      topics: row.topics.map((t) => ({
        slug: t.topic.slug,
        name: t.topic.name,
      })),
      examYear: row.examYear,
      paperLabel: row.paperLabel,
      questionType: row.questionType,
      difficulty: row.difficulty,
      promptMarkdown: row.promptMarkdown,
      scoringConfig: row.scoringConfigJson as unknown as ScoringConfig,
      isAuthenticPyq: row.isAuthenticPyq,
      sourceName: row.sourceName,
      sourceReference: row.sourceReference,
      licenseStatus: row.licenseStatus,
      hasVideo: Boolean(row.youtubeVideoId),
      hintCount: row._count.hints,
      solutionStepCount: row._count.solutionSteps,
    })),
    total,
    page: Math.min(page, totalPages),
    pageSize,
    totalPages,
  };
}

// ============================================================================
// Three-Stage Question Workspace Queries (Strict Anti-Spoiler Projections)
// ============================================================================

export interface QuestionStageOneDTO extends QuestionListItemDTO {
  mode: "database" | "sandbox";
  options: ServerQuestionRecord["options"];
  youtubeVideoId: string | null;
  youtubeStartSec: number | null;
  videoTitle: string | null;
  attributionNote: string | null;
  hintLevels: { level: number; title: string; hintKind: string }[];
}

export interface QuestionHintDTO {
  level: number;
  title: string;
  contentMarkdown: string;
  hintKind: string;
}

export interface QuestionSolutionDTO {
  questionId: string;
  answerKey: ServerQuestionRecord["answerKey"];
  steps: ServerQuestionRecord["solutionSteps"];
}

/** Internal loader — returns full server record (NEVER pass straight to client). */
export async function getServerQuestionById(
  id: string,
): Promise<{ mode: "database" | "sandbox"; record: ServerQuestionRecord } | null> {
  if (!hasDatabaseUrl()) {
    const generated = resolveGeneratedQuestionById(id);
    if (generated) return { mode: "sandbox", record: generated };
    const found = SANDBOX_QUESTIONS.find((q) => q.id === id);
    return found ? { mode: "sandbox", record: found } : null;
  }

  const row = await prisma.question.findFirst({
    where: { id, status: "PUBLISHED" },
    include: {
      exam: { select: { slug: true, shortName: true } },
      subject: { select: { slug: true, name: true } },
      primaryChapter: { select: { slug: true, name: true } },
      topics: { select: { topic: { select: { slug: true, name: true } } } },
      hints: { orderBy: { level: "asc" } },
      solutionSteps: { orderBy: { stepOrder: "asc" } },
    },
  });

  if (!row) return null;

  return {
    mode: "database",
    record: {
      id: row.id,
      publicCode: row.publicCode,
      title: row.title,
      examSlug: row.exam.slug,
      examShortName: row.exam.shortName,
      subjectSlug: row.subject.slug,
      subjectName: row.subject.name,
      chapterSlug: row.primaryChapter.slug,
      chapterName: row.primaryChapter.name,
      topics: row.topics.map((t) => ({ slug: t.topic.slug, name: t.topic.name })),
      examYear: row.examYear,
      paperLabel: row.paperLabel,
      questionType: row.questionType,
      difficulty: row.difficulty,
      promptMarkdown: row.promptMarkdown,
      options: row.optionsJson as unknown as ServerQuestionRecord["options"],
      answerKey: row.answerKeyJson as unknown as ServerQuestionRecord["answerKey"],
      scoringConfig: row.scoringConfigJson as unknown as ScoringConfig,
      youtubeVideoId: row.youtubeVideoId,
      youtubeStartSec: row.youtubeStartSec,
      videoTitle: row.videoTitle,
      isAuthenticPyq: row.isAuthenticPyq,
      sourceName: row.sourceName,
      sourceReference: row.sourceReference,
      licenseStatus: row.licenseStatus,
      attributionNote: row.attributionNote,
      status: "PUBLISHED",
      hints: row.hints.map((h) => ({
        level: h.level,
        title: h.title,
        contentMarkdown: h.contentMarkdown,
        hintKind: h.hintKind,
      })),
      solutionSteps: row.solutionSteps.map((s) => ({
        stepOrder: s.stepOrder,
        title: s.title,
        narrationMarkdown: s.narrationMarkdown,
        equationLatex: s.equationLatex ?? undefined,
        highlightTokens: Array.isArray(s.highlightTokensJson)
          ? (s.highlightTokensJson as string[])
          : undefined,
        visualPayload:
          (s.visualPayloadJson as ServerQuestionRecord["solutionSteps"][number]["visualPayload"]) ?? {
            type: "equation_only",
          },
        transitionNote: s.transitionNote ?? undefined,
        isFinalAnswer: s.isFinalAnswer,
        durationMs: s.durationMs,
        sourceKind: s.sourceKind,
      })),
    },
  };
}

/** Stage 1 safe question payload (NO answerKey, NO hint content, NO solution steps). */
export async function getQuestionStageOne(
  id: string,
): Promise<QuestionStageOneDTO | null> {
  const loaded = await getServerQuestionById(id);
  if (!loaded) return null;
  const { mode, record } = loaded;

  return {
    mode,
    ...toListItemDTO(record),
    options: record.options,
    youtubeVideoId: record.youtubeVideoId,
    youtubeStartSec: record.youtubeStartSec,
    videoTitle: record.videoTitle,
    attributionNote: record.attributionNote,
    hintLevels: record.hints
      .slice()
      .sort((a, b) => a.level - b.level)
      .map((h) => ({
        level: h.level,
        title: h.title,
        hintKind: h.hintKind,
      })),
  };
}

/** Stage 2 progressive hint lookup for a specific level. */
export async function getQuestionHint(
  id: string,
  level: number,
): Promise<QuestionHintDTO | null> {
  const loaded = await getServerQuestionById(id);
  if (!loaded) return null;
  const hint = loaded.record.hints.find((h) => h.level === level);
  return hint
    ? {
        level: hint.level,
        title: hint.title,
        contentMarkdown: hint.contentMarkdown,
        hintKind: hint.hintKind,
      }
    : null;
}

/** Stage 3 solution timeline lookup. */
export async function getQuestionSolution(
  id: string,
): Promise<QuestionSolutionDTO | null> {
  const loaded = await getServerQuestionById(id);
  if (!loaded) return null;

  return {
    questionId: loaded.record.id,
    answerKey: loaded.record.answerKey,
    steps: loaded.record.solutionSteps
      .slice()
      .sort((a, b) => a.stepOrder - b.stepOrder),
  };
}
