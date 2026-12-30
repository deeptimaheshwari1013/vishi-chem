import { describe, expect, it } from "vitest";
import { SANDBOX_QUESTIONS } from "@/server/questions/sandbox-data";
import { buildTutorSystemPrompt } from "./tutor-service";

describe("AI tutor system prompt policy", () => {
  it("withholds solutions and forbids spoiling in Stage 1", () => {
    const question = SANDBOX_QUESTIONS[0]!;
    const prompt = buildTutorSystemPrompt({
      question,
      stageContext: 1,
      maxHintLevelSeen: 0,
    });
    expect(prompt).toContain("DO NOT reveal the final answer");
    expect(prompt).toContain("Withheld from tutor response policy");
    expect(prompt).toContain(question.examShortName);
  });

  it("calibrates tone appropriately for NEET vs JEE Advanced / Olympiads", () => {
    const neet = SANDBOX_QUESTIONS.find((q) => q.examSlug === "neet-ug")!;
    const adv = SANDBOX_QUESTIONS.find((q) => q.examSlug === "jee-advanced")!;

    expect(
      buildTutorSystemPrompt({ question: neet, stageContext: 2, maxHintLevelSeen: 1 }),
    ).toContain("NEET UG");
    expect(
      buildTutorSystemPrompt({ question: adv, stageContext: 3, maxHintLevelSeen: 2 }),
    ).toContain("multi-concept reasoning");
  });
});
