import type {
  AnswerKey,
  ScoringConfig,
  StudentResponse,
} from "@/lib/domain/question-schemas";

export interface GradingResult {
  isCorrect: boolean | null; // null for subjective self-assessment when ungraded
  isPartiallyCorrect: boolean;
  scoreAwarded: number;
  maxScore: number;
  feedbackCode:
    | "CORRECT"
    | "PARTIAL_CREDIT"
    | "INCORRECT"
    | "SELF_ASSESSED"
    | "TYPE_MISMATCH";
  summary: string;
}

/**
 * Pure, deterministic server-side grading engine supporting all 6 exam
 * question formats, including JEE Advanced partial credit on multi-select
 * and range/tolerance checks on numerical problems.
 */
export function gradeAttempt(
  answerKey: AnswerKey,
  response: StudentResponse,
  scoring: ScoringConfig,
): GradingResult {
  if (answerKey.kind !== response.kind) {
    return {
      isCorrect: false,
      isPartiallyCorrect: false,
      scoreAwarded: 0,
      maxScore: scoring.correctMarks,
      feedbackCode: "TYPE_MISMATCH",
      summary: "Response format does not match question type.",
    };
  }

  switch (answerKey.kind) {
    case "MCQ_SINGLE":
    case "ASSERTION_REASON": {
      const selected =
        response.kind === "MCQ_SINGLE" || response.kind === "ASSERTION_REASON"
          ? response.selectedOptionId
          : "";
      const correct = selected === answerKey.correctOptionId;
      return {
        isCorrect: correct,
        isPartiallyCorrect: false,
        scoreAwarded: correct ? scoring.correctMarks : scoring.incorrectMarks,
        maxScore: scoring.correctMarks,
        feedbackCode: correct ? "CORRECT" : "INCORRECT",
        summary: correct
          ? "Exact match with the verified answer."
          : "Not quite — try reviewing a hint or checking your assumptions.",
      };
    }

    case "MCQ_MULTI": {
      const correctSet = new Set(answerKey.correctOptionIds);
      const selectedIds = Array.from(
        new Set(response.kind === "MCQ_MULTI" ? response.selectedOptionIds : []),
      );
      const hasWrong = selectedIds.some((id) => !correctSet.has(id));
      const matchedCount = selectedIds.filter((id) => correctSet.has(id)).length;

      if (!hasWrong && matchedCount === correctSet.size) {
        return {
          isCorrect: true,
          isPartiallyCorrect: false,
          scoreAwarded: scoring.correctMarks,
          maxScore: scoring.correctMarks,
          feedbackCode: "CORRECT",
          summary: "All correct options identified.",
        };
      }

      if (
        !hasWrong &&
        matchedCount > 0 &&
        scoring.partialCreditMode === "jee_adv_multi"
      ) {
        // JEE Advanced rule: +1 per correctly chosen option when zero wrong options chosen.
        const partial = Math.min(matchedCount, scoring.correctMarks);
        return {
          isCorrect: false,
          isPartiallyCorrect: true,
          scoreAwarded: partial,
          maxScore: scoring.correctMarks,
          feedbackCode: "PARTIAL_CREDIT",
          summary: `Partial credit: ${matchedCount} of ${correctSet.size} correct options selected with no wrong choices.`,
        };
      }

      return {
        isCorrect: false,
        isPartiallyCorrect: false,
        scoreAwarded: scoring.incorrectMarks,
        maxScore: scoring.correctMarks,
        feedbackCode: "INCORRECT",
        summary: hasWrong
          ? "One or more selected options are incorrect."
          : "Selection is incomplete.",
      };
    }

    case "NUMERICAL": {
      const val = response.kind === "NUMERICAL" ? response.value : Number.NaN;
      const withinRange =
        answerKey.rangeMin !== undefined && answerKey.rangeMax !== undefined
          ? val >= answerKey.rangeMin && val <= answerKey.rangeMax
          : false;
      const diff = Math.abs(val - answerKey.value);
      const relAllowed =
        answerKey.relTolerance > 0
          ? Math.abs(answerKey.value) * answerKey.relTolerance
          : 0;
      const allowed = Math.max(answerKey.absTolerance, relAllowed);
      const correct = withinRange || diff <= allowed;

      return {
        isCorrect: correct,
        isPartiallyCorrect: false,
        scoreAwarded: correct ? scoring.correctMarks : scoring.incorrectMarks,
        maxScore: scoring.correctMarks,
        feedbackCode: correct ? "CORRECT" : "INCORRECT",
        summary: correct
          ? "Within the accepted numerical tolerance."
          : "Outside the accepted tolerance — double-check units, signs, and rounding.",
      };
    }

    case "MATCH_FOLLOWING": {
      const expectedKeys = Object.keys(answerKey.pairs);
      const studentPairs =
        response.kind === "MATCH_FOLLOWING" ? response.pairs : {};

      const allMatch = expectedKeys.every((key) => {
        const expected = [...(answerKey.pairs[key] ?? [])].sort();
        const actual = [...new Set(studentPairs[key] ?? [])].sort();
        return (
          expected.length === actual.length &&
          expected.every((val, i) => val === actual[i])
        );
      });

      return {
        isCorrect: allMatch,
        isPartiallyCorrect: false,
        scoreAwarded: allMatch ? scoring.correctMarks : scoring.incorrectMarks,
        maxScore: scoring.correctMarks,
        feedbackCode: allMatch ? "CORRECT" : "INCORRECT",
        summary: allMatch
          ? "Every pair matched accurately."
          : "One or more pairs do not match.",
      };
    }

    case "SUBJECTIVE": {
      const maxScore = answerKey.checkpoints.reduce(
        (sum, cp) => sum + cp.marks,
        0,
      );
      const checked = new Set(
        response.kind === "SUBJECTIVE"
          ? (response.checkedCheckpointIds ?? [])
          : [],
      );
      const earned = answerKey.checkpoints
        .filter((cp) => checked.has(cp.id))
        .reduce((sum, cp) => sum + cp.marks, 0);

      return {
        isCorrect: checked.size > 0 ? earned === maxScore : null,
        isPartiallyCorrect: checked.size > 0 && earned > 0 && earned < maxScore,
        scoreAwarded: earned,
        maxScore,
        feedbackCode: "SELF_ASSESSED",
        summary:
          checked.size > 0
            ? `Self-assessed score: ${earned} / ${maxScore} marks.`
            : "Compare your reasoning against the grading checkpoints below.",
      };
    }
  }
}
