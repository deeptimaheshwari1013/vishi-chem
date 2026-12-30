import { z } from "zod";
import { bulkQuestionImportRowSchema } from "@/lib/domain/question-schemas";

export interface ImportRowError {
  rowNumber: number;
  publicCode: string | null;
  issues: { field: string; message: string }[];
}

export interface ImportValidationResult {
  format: "json" | "csv";
  totalRows: number;
  validRows: z.infer<typeof bulkQuestionImportRowSchema>[];
  errors: ImportRowError[];
}

/**
 * Minimal RFC-4180 CSV parser supporting quoted fields and escaped quotes.
 * Avoids extra dependencies and handles multiline prompts safely.
 */
export function parseCsv(raw: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i]!;
    const next = raw[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      if (ch === "\r") i++;
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\r") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0]!.map((h) => h.trim());

  return rows.slice(1).map((values) => {
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? "";
    });
    return record;
  });
}

function tryJsonParse(value: string | undefined): unknown {
  if (!value) return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

/**
 * Validates bulk JSON or CSV question import payloads against Zod contracts.
 * Enforces strict PYQ provenance rules before anything reaches PostgreSQL.
 */
export function validateBulkQuestionImport(
  rawContent: string,
  format: "json" | "csv",
): ImportValidationResult {
  let candidateRows: unknown[] = [];

  if (format === "json") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      return {
        format,
        totalRows: 0,
        validRows: [],
        errors: [
          {
            rowNumber: 0,
            publicCode: null,
            issues: [{ field: "$", message: "Invalid JSON syntax." }],
          },
        ],
      };
    }

    if (!Array.isArray(parsed)) {
      return {
        format,
        totalRows: 0,
        validRows: [],
        errors: [
          {
            rowNumber: 0,
            publicCode: null,
            issues: [
              { field: "$", message: "JSON payload must be an array of question objects." },
            ],
          },
        ],
      };
    }
    candidateRows = parsed;
  } else {
    const records = parseCsv(rawContent);
    candidateRows = records.map((r) => ({
      publicCode: r.publicCode || undefined,
      examSlug: r.examSlug || undefined,
      subjectSlug: r.subjectSlug || undefined,
      chapterSlug: r.chapterSlug || undefined,
      topicSlugs: r.topicSlugs
        ? r.topicSlugs
            .split("|")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      examYear: r.examYear ? Number(r.examYear) : undefined,
      paperLabel: r.paperLabel || undefined,
      originalQNumber: r.originalQNumber || undefined,
      questionType: r.questionType || undefined,
      difficulty: r.difficulty || undefined,
      title: r.title || undefined,
      promptMarkdown: r.promptMarkdown || undefined,
      options: tryJsonParse(r.optionsJson),
      answerKey: tryJsonParse(r.answerKeyJson),
      scoringConfig: tryJsonParse(r.scoringConfigJson) ?? undefined,
      youtubeUrlOrId: r.youtubeUrlOrId || undefined,
      provenance: {
        isAuthenticPyq: r.isAuthenticPyq === "true",
        sourceName: r.sourceName || undefined,
        sourceReference: r.sourceReference || undefined,
        licenseStatus: r.licenseStatus || "PENDING_CHECK",
        attributionNote: r.attributionNote || undefined,
      },
    }));
  }

  const validRows: z.infer<typeof bulkQuestionImportRowSchema>[] = [];
  const errors: ImportRowError[] = [];

  candidateRows.forEach((rawRow, idx) => {
    const parsed = bulkQuestionImportRowSchema.safeParse(rawRow);
    if (parsed.success) {
      validRows.push(parsed.data);
    } else {
      const code =
        typeof rawRow === "object" &&
        rawRow !== null &&
        "publicCode" in rawRow &&
        typeof (rawRow as { publicCode?: unknown }).publicCode === "string"
          ? (rawRow as { publicCode: string }).publicCode
          : null;
      errors.push({
        rowNumber: idx + 1,
        publicCode: code,
        issues: parsed.error.issues.map((issue) => ({
          field: issue.path.join(".") || "$",
          message: issue.message,
        })),
      });
    }
  });

  return {
    format,
    totalRows: candidateRows.length,
    validRows,
    errors,
  };
}
