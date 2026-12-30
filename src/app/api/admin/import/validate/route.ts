import { NextResponse } from "next/server";
import { z } from "zod";
import { validateBulkQuestionImport } from "@/server/importer/parser";
import { isTrustedOrigin } from "@/server/security/csrf";

const validateSchema = z.object({
  format: z.enum(["json", "csv"]),
  content: z.string().min(2).max(2_000_000),
});

/**
 * Dry-run validator for CSV/JSON question import files.
 * Does NOT write to PostgreSQL — safe for checking formatting anytime.
 */
export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }

  const parsed = validateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide format ('json' or 'csv') and non-empty file content." },
      { status: 400 },
    );
  }

  const report = validateBulkQuestionImport(
    parsed.data.content,
    parsed.data.format,
  );

  return NextResponse.json({
    format: report.format,
    totalRows: report.totalRows,
    validCount: report.validRows.length,
    errorCount: report.errors.length,
    errors: report.errors,
    previewCodes: report.validRows.slice(0, 20).map((r) => ({
      publicCode: r.publicCode,
      examSlug: r.examSlug,
      questionType: r.questionType,
      isAuthenticPyq: r.provenance.isAuthenticPyq,
    })),
  });
}
