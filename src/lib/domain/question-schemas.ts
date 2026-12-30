import { z } from "zod";

/**
 * Shared Zod contracts for questions, options, answer keys, scoring,
 * authenticity provenance, and Stage 1 safe projections.
 */

export const questionTypeSchema = z.enum([
  "MCQ_SINGLE",
  "MCQ_MULTI",
  "NUMERICAL",
  "ASSERTION_REASON",
  "MATCH_FOLLOWING",
  "SUBJECTIVE",
]);

export type QuestionType = z.infer<typeof questionTypeSchema>;

export const difficultyLevelSchema = z.enum([
  "EASY",
  "MEDIUM",
  "HARD",
  "OLYMPIAD",
]);

export type DifficultyLevel = z.infer<typeof difficultyLevelSchema>;

export const licenseStatusSchema = z.enum([
  "AUTHORIZED",
  "PUBLIC_EXAM_PAPER",
  "ORIGINAL",
  "PENDING_CHECK",
]);

export const questionStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "VERIFIED",
  "PUBLISHED",
  "ARCHIVED",
]);

// --- Type-specific Options (Safe to send in Stage 1) ---

export const mcqOptionSchema = z.object({
  id: z.string().min(1).max(16),
  label: z.string().min(1).max(8),
  contentMarkdown: z.string().min(1),
});

export const matchItemSchema = z.object({
  id: z.string().min(1).max(16),
  label: z.string().min(1).max(8),
  contentMarkdown: z.string().min(1),
});

export const questionOptionsSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("MCQ_SINGLE"),
    choices: z.array(mcqOptionSchema).min(2).max(8),
  }),
  z.object({
    kind: z.literal("MCQ_MULTI"),
    choices: z.array(mcqOptionSchema).min(2).max(8),
  }),
  z.object({
    kind: z.literal("NUMERICAL"),
    unit: z.string().max(32).optional(),
    decimalPlaces: z.number().int().min(0).max(6).optional(),
    inputHint: z.string().max(120).optional(),
  }),
  z.object({
    kind: z.literal("ASSERTION_REASON"),
    assertionMarkdown: z.string().min(1),
    reasonMarkdown: z.string().min(1),
    choices: z.array(mcqOptionSchema).min(4).max(5),
  }),
  z.object({
    kind: z.literal("MATCH_FOLLOWING"),
    columnALabel: z.string().default("List I"),
    columnBLabel: z.string().default("List II"),
    columnA: z.array(matchItemSchema).min(2).max(8),
    columnB: z.array(matchItemSchema).min(2).max(10),
    allowManyToOne: z.boolean().default(false),
  }),
  z.object({
    kind: z.literal("SUBJECTIVE"),
    maxMarks: z.number().positive().max(100).default(10),
    answerGuidelines: z.string().max(500).optional(),
  }),
]);

export type QuestionOptions = z.infer<typeof questionOptionsSchema>;

// --- Type-specific Answer Keys (SERVER-ONLY during Stage 1) ---

export const rubricCheckpointSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  marks: z.number().positive(),
});

export const answerKeySchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("MCQ_SINGLE"),
    correctOptionId: z.string().min(1),
  }),
  z.object({
    kind: z.literal("MCQ_MULTI"),
    correctOptionIds: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    kind: z.literal("NUMERICAL"),
    value: z.number().finite(),
    absTolerance: z.number().min(0).default(0.01),
    relTolerance: z.number().min(0).max(0.5).default(0),
    rangeMin: z.number().finite().optional(),
    rangeMax: z.number().finite().optional(),
  }),
  z.object({
    kind: z.literal("ASSERTION_REASON"),
    correctOptionId: z.string().min(1),
  }),
  z.object({
    kind: z.literal("MATCH_FOLLOWING"),
    /** Mapping from columnA item id -> array of columnB item ids */
    pairs: z.record(z.string(), z.array(z.string().min(1)).min(1)),
  }),
  z.object({
    kind: z.literal("SUBJECTIVE"),
    checkpoints: z.array(rubricCheckpointSchema).min(1),
  }),
]);

export type AnswerKey = z.infer<typeof answerKeySchema>;

// --- Student Response Payloads ---

export const studentResponseSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("MCQ_SINGLE"),
    selectedOptionId: z.string().min(1),
  }),
  z.object({
    kind: z.literal("MCQ_MULTI"),
    selectedOptionIds: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    kind: z.literal("NUMERICAL"),
    value: z.number().finite(),
  }),
  z.object({
    kind: z.literal("ASSERTION_REASON"),
    selectedOptionId: z.string().min(1),
  }),
  z.object({
    kind: z.literal("MATCH_FOLLOWING"),
    pairs: z.record(z.string(), z.array(z.string().min(1))),
  }),
  z.object({
    kind: z.literal("SUBJECTIVE"),
    writtenResponse: z.string().max(10000).default(""),
    checkedCheckpointIds: z.array(z.string().min(1)).optional(),
  }),
]);

export type StudentResponse = z.infer<typeof studentResponseSchema>;

// --- Flexible Exam Marking Configuration ---

export const scoringConfigSchema = z.object({
  correctMarks: z.number().default(4),
  incorrectMarks: z.number().default(-1),
  unattemptedMarks: z.number().default(0),
  /** JEE Advanced-style +1 per correct option if no wrong option is selected. */
  partialCreditMode: z.enum(["none", "jee_adv_multi"]).default("none"),
});

export type ScoringConfig = z.infer<typeof scoringConfigSchema>;

// --- Provenance & Bulk Import Validation ---

export const provenanceSchema = z.object({
  isAuthenticPyq: z.boolean().default(false),
  sourceName: z.string().max(200).optional(),
  sourceReference: z.string().max(200).optional(),
  licenseStatus: licenseStatusSchema.default("PENDING_CHECK"),
  attributionNote: z.string().max(500).optional(),
});

export const bulkQuestionImportRowSchema = z
  .object({
    publicCode: z.string().min(3).max(64),
    examSlug: z.string().min(2).max(64),
    subjectSlug: z.string().min(2).max(64),
    chapterSlug: z.string().min(2).max(100),
    topicSlugs: z.array(z.string().min(2).max(100)).min(1),
    examYear: z.number().int().min(1970).max(2030).optional(),
    paperLabel: z.string().max(100).optional(),
    originalQNumber: z.string().max(32).optional(),
    questionType: questionTypeSchema,
    difficulty: difficultyLevelSchema,
    title: z.string().max(200).optional(),
    promptMarkdown: z.string().min(10),
    options: questionOptionsSchema,
    answerKey: answerKeySchema,
    scoringConfig: scoringConfigSchema.default({
      correctMarks: 4,
      incorrectMarks: -1,
      unattemptedMarks: 0,
      partialCreditMode: "none",
    }),
    youtubeUrlOrId: z.string().max(300).optional(),
    provenance: provenanceSchema,
  })
  .superRefine((row, ctx) => {
    if (row.options.kind !== row.questionType) {
      ctx.addIssue({
        code: "custom",
        path: ["options", "kind"],
        message: `Options kind (${row.options.kind}) must match questionType (${row.questionType}).`,
      });
    }
    if (row.answerKey.kind !== row.questionType) {
      ctx.addIssue({
        code: "custom",
        path: ["answerKey", "kind"],
        message: `Answer key kind (${row.answerKey.kind}) must match questionType (${row.questionType}).`,
      });
    }
    if (row.provenance.isAuthenticPyq && !row.provenance.sourceName) {
      ctx.addIssue({
        code: "custom",
        path: ["provenance", "sourceName"],
        message:
          "Authentic PYQs must include sourceName for attribution and verification.",
      });
    }
    if (row.provenance.isAuthenticPyq && !row.examYear) {
      ctx.addIssue({
        code: "custom",
        path: ["examYear"],
        message: "Authentic PYQs must specify examYear.",
      });
    }
  });

export type BulkQuestionImportRow = z.infer<typeof bulkQuestionImportRowSchema>;
