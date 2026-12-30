import { NextResponse } from "next/server";
import { z } from "zod";
import { studentResponseSchema } from "@/lib/domain/question-schemas";
import { gradeAttempt } from "@/server/attempts/scoring";
import { getCurrentUser, isDatabaseConfigured } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { getServerQuestionById } from "@/server/questions/repository";
import { isTrustedOrigin } from "@/server/security/csrf";

const attemptBodySchema = z.object({
  response: studentResponseSchema,
  maxHintLevelUsed: z.number().int().min(0).max(10).default(0),
  solutionRevealed: z.boolean().default(false),
  timeSpentSec: z.number().int().min(0).max(36000).default(0),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted request origin." }, { status: 403 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = attemptBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid attempt payload.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const loaded = await getServerQuestionById(id);
    if (!loaded) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const { record } = loaded;
    const grading = gradeAttempt(
      record.answerKey,
      parsed.data.response,
      record.scoringConfig,
    );

    // Persist attempt & update user summary only when Postgres + authenticated user exist
    let persisted = false;
    if (isDatabaseConfigured() && loaded.mode === "database") {
      const user = await getCurrentUser();
      if (user) {
        const progress =
          grading.isCorrect === true
            ? parsed.data.maxHintLevelUsed > 0
              ? "SOLVED_WITH_HINT"
              : "SOLVED"
            : parsed.data.solutionRevealed
              ? "VIEWED_SOLUTION"
              : "ATTEMPTED_INCORRECT";

        await prisma.$transaction([
          prisma.attempt.create({
            data: {
              userId: user.id,
              questionId: record.id,
              responseJson: parsed.data.response,
              isCorrect: grading.isCorrect,
              scoreAwarded: grading.scoreAwarded,
              maxHintLevelUsed: parsed.data.maxHintLevelUsed,
              solutionRevealed: parsed.data.solutionRevealed,
              timeSpentSec: parsed.data.timeSpentSec,
            },
          }),
          prisma.userQuestionState.upsert({
            where: {
              userId_questionId: { userId: user.id, questionId: record.id },
            },
            create: {
              userId: user.id,
              questionId: record.id,
              progress,
              bestScore: grading.scoreAwarded,
              totalTimeSec: parsed.data.timeSpentSec,
              attemptCount: 1,
              lastAttemptedAt: new Date(),
            },
            update: {
              progress,
              bestScore: { set: grading.scoreAwarded },
              totalTimeSec: { increment: parsed.data.timeSpentSec },
              attemptCount: { increment: 1 },
              lastAttemptedAt: new Date(),
            },
          }),
        ]);
        persisted = true;
      }
    }

    return NextResponse.json({
      grading,
      persisted,
      /** For subjective self-assessment, reveal rubric checkpoints after submission. */
      rubricCheckpoints:
        record.answerKey.kind === "SUBJECTIVE"
          ? record.answerKey.checkpoints
          : undefined,
    });
  } catch (err) {
    console.error("[POST /api/questions/:id/attempt]", err);
    return NextResponse.json(
      { error: "Unable to evaluate attempt." },
      { status: 500 },
    );
  }
}
