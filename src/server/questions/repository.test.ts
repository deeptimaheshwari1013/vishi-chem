import { describe, expect, it } from "vitest";
import { getTaxonomyTree, listQuestions } from "./repository";

describe("question repository (sandbox fallback mode)", () => {
  it("returns exams, subjects, and explicit sandbox mode when DATABASE_URL is unset", async () => {
    const tree = await getTaxonomyTree();
    expect(tree.mode).toBe("sandbox");
    expect(tree.exams.length).toBeGreaterThanOrEqual(5);
    expect(tree.subjects.map((s) => s.slug)).toEqual(
      expect.arrayContaining(["physics", "chemistry", "mathematics", "biology"]),
    );
  });

  it("never leaks answer keys, hints, or solution steps in list results", async () => {
    const result = await listQuestions({});
    expect(result.items.length).toBeGreaterThan(0);

    for (const item of result.items) {
      expect(item).not.toHaveProperty("answerKey");
      expect(item).not.toHaveProperty("hints");
      expect(item).not.toHaveProperty("solutionSteps");
      expect(item).not.toHaveProperty("options");
      // Sandbox records must never claim to be authentic PYQs
      expect(item.isAuthenticPyq).toBe(false);
    }
  });

  it("filters accurately by exam, subject, difficulty, type, and authenticOnly", async () => {
    const nsec = await listQuestions({ exam: "nsec" });
    expect(nsec.items.every((q) => q.examSlug === "nsec")).toBe(true);

    const multi = await listQuestions({ type: "MCQ_MULTI" });
    expect(multi.items.length).toBe(1);
    expect(multi.items[0]?.subjectSlug).toBe("physics");

    const authenticOnly = await listQuestions({ authenticOnly: true });
    expect(authenticOnly.total).toBe(0);
    expect(authenticOnly.items).toHaveLength(0);
  });

  it("supports topic filtering and case-insensitive search", async () => {
    const byTopic = await listQuestions({ topic: "king-property" });
    expect(byTopic.total).toBe(1);
    expect(byTopic.items[0]?.questionType).toBe("NUMERICAL");

    const bySearch = await listQuestions({ search: "gibbs" });
    expect(bySearch.items.length).toBeGreaterThanOrEqual(1);
  });
});
