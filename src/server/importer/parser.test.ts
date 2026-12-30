import { describe, expect, it } from "vitest";
import { parseCsv, validateBulkQuestionImport } from "./parser";

describe("bulk question importer", () => {
  it("parses quoted CSV fields with commas cleanly", () => {
    const csv = [
      "publicCode,promptMarkdown",
      'Q-01,"Find speed, given height h = 1 m"',
    ].join("\n");
    const rows = parseCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.promptMarkdown).toBe("Find speed, given height h = 1 m");
  });

  it("validates well-formed JSON question batches and rejects missing PYQ provenance", () => {
    const json = JSON.stringify([
      {
        publicCode: "VAL-01",
        examSlug: "jee-main",
        subjectSlug: "physics",
        chapterSlug: "mechanics-energy",
        topicSlugs: ["conservation-of-energy"],
        questionType: "MCQ_SINGLE",
        difficulty: "EASY",
        promptMarkdown: "Valid original test problem prompt text.",
        options: {
          kind: "MCQ_SINGLE",
          choices: [
            { id: "A", label: "A", contentMarkdown: "1" },
            { id: "B", label: "B", contentMarkdown: "2" },
          ],
        },
        answerKey: { kind: "MCQ_SINGLE", correctOptionId: "A" },
        provenance: { isAuthenticPyq: false, licenseStatus: "ORIGINAL" },
      },
      {
        publicCode: "BAD-PYQ-02",
        examSlug: "jee-advanced",
        subjectSlug: "physics",
        chapterSlug: "electrostatics",
        topicSlugs: ["gauss-law"],
        questionType: "MCQ_SINGLE",
        difficulty: "HARD",
        promptMarkdown: "Claims authentic PYQ without year or source.",
        options: {
          kind: "MCQ_SINGLE",
          choices: [
            { id: "A", label: "A", contentMarkdown: "1" },
            { id: "B", label: "B", contentMarkdown: "2" },
          ],
        },
        answerKey: { kind: "MCQ_SINGLE", correctOptionId: "A" },
        provenance: { isAuthenticPyq: true },
      },
    ]);

    const report = validateBulkQuestionImport(json, "json");
    expect(report.totalRows).toBe(2);
    expect(report.validRows).toHaveLength(1);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0]?.publicCode).toBe("BAD-PYQ-02");
  });

  it("returns clean syntax error on invalid JSON", () => {
    const report = validateBulkQuestionImport("{not-json", "json");
    expect(report.errors).toHaveLength(1);
    expect(report.validRows).toHaveLength(0);
  });
});
