import { describe, expect, it } from "vitest";
import { extractYouTubeVideoId, formatDuration } from "./utils";
import { bulkQuestionImportRowSchema } from "./domain/question-schemas";
import { solutionStepSchema } from "./domain/solution-dsl";

describe("extractYouTubeVideoId", () => {
  it("extracts valid 11-char IDs from supported URL forms", () => {
    expect(extractYouTubeVideoId("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
    expect(extractYouTubeVideoId("https://youtu.be/dQw4w9WgXcQ?t=45")).toBe(
      "dQw4w9WgXcQ",
    );
    expect(
      extractYouTubeVideoId("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"),
    ).toBe("dQw4w9WgXcQ");
  });

  it("rejects empty, malformed, or non-YouTube URLs", () => {
    expect(extractYouTubeVideoId("")).toBeNull();
    expect(extractYouTubeVideoId("https://evil.example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(extractYouTubeVideoId("not-an-id")).toBeNull();
  });
});

describe("formatDuration", () => {
  it("formats seconds cleanly", () => {
    expect(formatDuration(0)).toBe("00:00");
    expect(formatDuration(95)).toBe("01:35");
    expect(formatDuration(3665)).toBe("1:01:05");
  });
});

describe("domain Zod schemas", () => {
  it("enforces sourceName and examYear for authentic PYQs", () => {
    const result = bulkQuestionImportRowSchema.safeParse({
      publicCode: "JEA-2023-PHY-01",
      examSlug: "jee-advanced",
      subjectSlug: "physics",
      chapterSlug: "rotational-motion",
      topicSlugs: ["angular-momentum"],
      questionType: "MCQ_SINGLE",
      difficulty: "HARD",
      promptMarkdown: "Placeholder validation prompt for schema testing.",
      options: {
        kind: "MCQ_SINGLE",
        choices: [
          { id: "A", label: "A", contentMarkdown: "Option A" },
          { id: "B", label: "B", contentMarkdown: "Option B" },
        ],
      },
      answerKey: { kind: "MCQ_SINGLE", correctOptionId: "A" },
      provenance: { isAuthenticPyq: true },
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("provenance.sourceName");
      expect(paths).toContain("examYear");
    }
  });

  it("validates declarative animated solution steps", () => {
    const parsed = solutionStepSchema.safeParse({
      stepOrder: 1,
      title: "Identify conserved quantities",
      narrationMarkdown: "No external torque acts about the pivot point.",
      equationLatex: "\\tau_{\\text{ext}} = 0 \\implies L = \\text{constant}",
      visualPayload: {
        type: "svg_scene",
        viewBox: [0, 0, 320, 180],
        activeLayers: ["pivot", "rod"],
        primitives: [
          { shape: "circle", layer: "pivot", cx: 80, cy: 90, r: 5 },
          { shape: "line", layer: "rod", x1: 80, y1: 90, x2: 240, y2: 90 },
        ],
      },
    });
    expect(parsed.success).toBe(true);
  });
});
