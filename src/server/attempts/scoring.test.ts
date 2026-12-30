import { describe, expect, it } from "vitest";
import { gradeAttempt } from "./scoring";
import type { ScoringConfig } from "@/lib/domain/question-schemas";

const jeeAdvScoring: ScoringConfig = {
  correctMarks: 4,
  incorrectMarks: -2,
  unattemptedMarks: 0,
  partialCreditMode: "jee_adv_multi",
};

const standardScoring: ScoringConfig = {
  correctMarks: 4,
  incorrectMarks: -1,
  unattemptedMarks: 0,
  partialCreditMode: "none",
};

describe("gradeAttempt scoring engine", () => {
  it("grades single-choice MCQ accurately", () => {
    const key = { kind: "MCQ_SINGLE" as const, correctOptionId: "B" };
    expect(
      gradeAttempt(key, { kind: "MCQ_SINGLE", selectedOptionId: "B" }, standardScoring),
    ).toMatchObject({ isCorrect: true, scoreAwarded: 4, feedbackCode: "CORRECT" });

    expect(
      gradeAttempt(key, { kind: "MCQ_SINGLE", selectedOptionId: "A" }, standardScoring),
    ).toMatchObject({ isCorrect: false, scoreAwarded: -1, feedbackCode: "INCORRECT" });
  });

  it("applies JEE Advanced partial credit on multi-select questions", () => {
    const key = {
      kind: "MCQ_MULTI" as const,
      correctOptionIds: ["A", "C", "D"],
    };

    // Full match
    expect(
      gradeAttempt(
        key,
        { kind: "MCQ_MULTI", selectedOptionIds: ["D", "A", "C"] },
        jeeAdvScoring,
      ),
    ).toMatchObject({ isCorrect: true, scoreAwarded: 4 });

    // Partial match without any wrong selection
    expect(
      gradeAttempt(
        key,
        { kind: "MCQ_MULTI", selectedOptionIds: ["A", "C"] },
        jeeAdvScoring,
      ),
    ).toMatchObject({
      isCorrect: false,
      isPartiallyCorrect: true,
      scoreAwarded: 2,
      feedbackCode: "PARTIAL_CREDIT",
    });

    // Any wrong option triggers negative marks
    expect(
      gradeAttempt(
        key,
        { kind: "MCQ_MULTI", selectedOptionIds: ["A", "B"] },
        jeeAdvScoring,
      ),
    ).toMatchObject({
      isCorrect: false,
      isPartiallyCorrect: false,
      scoreAwarded: -2,
    });
  });

  it("grades numerical answers within absolute and relative tolerance or range", () => {
    const key = {
      kind: "NUMERICAL" as const,
      value: 9.81,
      absTolerance: 0.05,
      relTolerance: 0,
    };
    expect(
      gradeAttempt(key, { kind: "NUMERICAL", value: 9.8 }, standardScoring).isCorrect,
    ).toBe(true);
    expect(
      gradeAttempt(key, { kind: "NUMERICAL", value: 10.1 }, standardScoring).isCorrect,
    ).toBe(false);

    const rangeKey = {
      kind: "NUMERICAL" as const,
      value: 1.5,
      absTolerance: 0,
      relTolerance: 0,
      rangeMin: 1.48,
      rangeMax: 1.52,
    };
    expect(
      gradeAttempt(rangeKey, { kind: "NUMERICAL", value: 1.51 }, standardScoring).isCorrect,
    ).toBe(true);
  });

  it("grades assertion-reason and match-the-following accurately", () => {
    const arKey = { kind: "ASSERTION_REASON" as const, correctOptionId: "A" };
    expect(
      gradeAttempt(
        arKey,
        { kind: "ASSERTION_REASON", selectedOptionId: "A" },
        standardScoring,
      ).scoreAwarded,
    ).toBe(4);

    const matchKey = {
      kind: "MATCH_FOLLOWING" as const,
      pairs: { A: ["P", "R"], B: ["Q"], C: ["S"] },
    };
    expect(
      gradeAttempt(
        matchKey,
        {
          kind: "MATCH_FOLLOWING",
          pairs: { A: ["R", "P"], B: ["Q"], C: ["S"] },
        },
        standardScoring,
      ).isCorrect,
    ).toBe(true);
    expect(
      gradeAttempt(
        matchKey,
        {
          kind: "MATCH_FOLLOWING",
          pairs: { A: ["P"], B: ["Q"], C: ["S"] },
        },
        standardScoring,
      ).isCorrect,
    ).toBe(false);
  });

  it("supports self-assessment rubric grading for subjective Olympiad questions", () => {
    const key = {
      kind: "SUBJECTIVE" as const,
      checkpoints: [
        { id: "c1", description: "State conservation law", marks: 3 },
        { id: "c2", description: "Derive expression", marks: 5 },
        { id: "c3", description: "Verify limiting case", marks: 2 },
      ],
    };

    const result = gradeAttempt(
      key,
      {
        kind: "SUBJECTIVE",
        writtenResponse: "Student working...",
        checkedCheckpointIds: ["c1", "c3"],
      },
      standardScoring,
    );

    expect(result).toMatchObject({
      isCorrect: false,
      isPartiallyCorrect: true,
      scoreAwarded: 5,
      maxScore: 10,
      feedbackCode: "SELF_ASSESSED",
    });
  });

  it("rejects mismatched response types safely", () => {
    const result = gradeAttempt(
      { kind: "MCQ_SINGLE", correctOptionId: "A" },
      { kind: "NUMERICAL", value: 1 },
      standardScoring,
    );
    expect(result.feedbackCode).toBe("TYPE_MISMATCH");
    expect(result.scoreAwarded).toBe(0);
  });
});
