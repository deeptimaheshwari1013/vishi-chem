import { NextResponse } from "next/server";
import { z } from "zod";
import { extractYouTubeVideoId } from "@/lib/utils";
import { requireRole } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { validateBulkQuestionImport } from "@/server/importer/parser";
import { isTrustedOrigin } from "@/server/security/csrf";

const commitSchema = z.object({
  filename: z.string().min(1).max(160),
  format: z.enum(["json", "csv"]),
  content: z.string().min(2).max(2_000_000),
});

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }

  const auth = await requireRole(["ADMIN", "REVIEWER"]);
  if (!auth.ok) return auth.response;

  const parsed = commitSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid import payload." }, { status: 400 });
  }

  const report = validateBulkQuestionImport(
    parsed.data.content,
    parsed.data.format,
  );
  if (report.errors.length > 0 || report.validRows.length === 0) {
    return NextResponse.json(
      {
        error: "Fix all validation errors before committing import.",
        report,
      },
      { status: 400 },
    );
  }

  try {
    const batch = await prisma.$transaction(async (tx) => {
      const importBatch = await tx.importBatch.create({
        data: {
          uploadedById: auth.user.id,
          filename: parsed.data.filename,
          format: parsed.data.format === "json" ? "JSON" : "CSV",
          status: "COMMITTED",
          totalRows: report.totalRows,
          validRows: report.validRows.length,
        },
      });

      for (const row of report.validRows) {
        const exam = await tx.exam.findUnique({ where: { slug: row.examSlug } });
        const subject = await tx.subject.findUnique({
          where: { slug: row.subjectSlug },
        });
        if (!exam || !subject) {
          throw new Error(
            `Unknown examSlug '${row.examSlug}' or subjectSlug '${row.subjectSlug}' for ${row.publicCode}.`,
          );
        }

        const chapter = await tx.chapter.findUnique({
          where: {
            subjectId_slug: { subjectId: subject.id, slug: row.chapterSlug },
          },
        });
        if (!chapter) {
          throw new Error(
            `Unknown chapterSlug '${row.chapterSlug}' under '${row.subjectSlug}' for ${row.publicCode}.`,
          );
        }

        await tx.question.create({
          data: {
            publicCode: row.publicCode,
            examId: exam.id,
            subjectId: subject.id,
            primaryChapterId: chapter.id,
            examYear: row.examYear ?? null,
            paperLabel: row.paperLabel ?? null,
            originalQNumber: row.originalQNumber ?? null,
            questionType: row.questionType,
            difficulty: row.difficulty,
            title: row.title ?? null,
            promptMarkdown: row.promptMarkdown,
            optionsJson: row.options,
            answerKeyJson: row.answerKey,
            scoringConfigJson: row.scoringConfig,
            youtubeVideoId: extractYouTubeVideoId(row.youtubeUrlOrId),
            isAuthenticPyq: row.provenance.isAuthenticPyq,
            sourceName: row.provenance.sourceName ?? null,
            sourceReference: row.provenance.sourceReference ?? null,
            licenseStatus: row.provenance.licenseStatus,
            attributionNote: row.provenance.attributionNote ?? null,
            status: "DRAFT",
            createdById: auth.user.id,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          actorId: auth.user.id,
          action: "BULK_IMPORT_COMMITTED",
          entityType: "ImportBatch",
          entityId: importBatch.id,
          diffJson: { count: report.validRows.length, filename: parsed.data.filename },
        },
      });

      return importBatch;
    });

    return NextResponse.json({ batchId: batch.id, committed: report.validRows.length });
  } catch (err) {
    console.error("[POST /api/admin/import/commit]", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Transactional import commit failed.",
      },
      { status: 400 },
    );
  }
}
