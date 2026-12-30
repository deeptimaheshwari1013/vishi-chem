import { describe, expect, it } from "vitest";
import { getTaxonomyTree, listQuestions } from "./repository";

describe("Chemistry-only question repository", () => {
  it("exposes strictly Chemistry branches and zero Physics/Math/Biology", async () => {
    const tree = await getTaxonomyTree();
    expect(tree.mode).toBe("sandbox");
    const slugs = tree.subjects.map((s) => s.slug);
    expect(slugs).toEqual([
      "physical-chemistry",
      "inorganic-chemistry",
      "organic-chemistry",
    ]);
    expect(slugs).not.toContain("physics");
    expect(slugs).not.toContain("mathematics");
    expect(slugs).not.toContain("biology");
  });

  it("provides large categorized Chemistry volume without leaking spoilers", async () => {
    const all = await listQuestions({ pageSize: 12 });
    expect(all.total).toBeGreaterThan(25000);
    expect(all.items).toHaveLength(12);

    for (const item of all.items) {
      expect(item).not.toHaveProperty("answerKey");
      expect(item).not.toHaveProperty("hints");
      expect(item).not.toHaveProperty("solutionSteps");
      expect(item).not.toHaveProperty("options");
      // Generated and curated items must never claim to be authentic PYQs
      expect(item.isAuthenticPyq).toBe(false);
    }
  });

  it("categorizes Chemistry questions cleanly by difficulty level and branch", async () => {
    const easy = await listQuestions({ difficulty: "EASY" });
    expect(easy.total).toBeGreaterThan(1000);
    expect(easy.items.every((q) => q.difficulty === "EASY")).toBe(true);

    const olympiad = await listQuestions({ difficulty: "OLYMPIAD" });
    expect(olympiad.total).toBeGreaterThan(1000);
    expect(olympiad.items.every((q) => q.difficulty === "OLYMPIAD")).toBe(true);

    const organic = await listQuestions({ subject: "organic-chemistry" });
    expect(organic.total).toBeGreaterThan(1000);
    expect(organic.items.every((q) => q.subjectSlug === "organic-chemistry")).toBe(true);

    const authenticOnly = await listQuestions({ authenticOnly: true });
    expect(authenticOnly.total).toBe(0);
    expect(authenticOnly.items).toHaveLength(0);
  });
});
