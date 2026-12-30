import { describe, expect, it } from "vitest";
import {
  CHEM_TEMPLATES,
  TOTAL_GENERATED_CHEMISTRY_COUNT,
  resolveGeneratedQuestionById,
} from "./chem-generator";
import { gradeAttempt } from "@/server/attempts/scoring";

describe("parametric Chemistry practice engine", () => {
  it("provides >30,000 deterministic Chemistry practice items across all 4 levels", () => {
    expect(TOTAL_GENERATED_CHEMISTRY_COUNT).toBeGreaterThanOrEqual(30000);
    const levels = new Set(CHEM_TEMPLATES.map((t) => t.difficulty));
    expect(Array.from(levels).sort()).toEqual(["EASY", "HARD", "MEDIUM", "OLYMPIAD"]);
  });

  it("resolves generated IDs deterministically and grades exact answers accurately", () => {
    const q1 = resolveGeneratedQuestionById("gen-molarity-basic-42");
    const q2 = resolveGeneratedQuestionById("gen-molarity-basic-42");
    expect(q1).not.toBeNull();
    expect(q1?.promptMarkdown).toBe(q2?.promptMarkdown);
    expect(q1?.isAuthenticPyq).toBe(false);
    expect(q1?.hints.length).toBeGreaterThanOrEqual(1);
    expect(q1?.solutionSteps.length).toBeGreaterThanOrEqual(1);

    if (q1?.answerKey.kind === "MCQ_SINGLE") {
      const verdict = gradeAttempt(
        q1.answerKey,
        { kind: "MCQ_SINGLE", selectedOptionId: q1.answerKey.correctOptionId },
        q1.scoringConfig,
      );
      expect(verdict.isCorrect).toBe(true);
    }

    const numQ = resolveGeneratedQuestionById("gen-gibbs-free-energy-17");
    expect(numQ?.answerKey.kind).toBe("NUMERICAL");
    if (numQ?.answerKey.kind === "NUMERICAL") {
      const verdict = gradeAttempt(
        numQ.answerKey,
        { kind: "NUMERICAL", value: numQ.answerKey.value },
        numQ.scoringConfig,
      );
      expect(verdict.isCorrect).toBe(true);
    }
  });

  it("rejects out-of-range or unknown generated IDs safely", () => {
    expect(resolveGeneratedQuestionById("gen-unknown-0")).toBeNull();
    expect(resolveGeneratedQuestionById("gen-molarity-basic-999999")).toBeNull();
  });
});
