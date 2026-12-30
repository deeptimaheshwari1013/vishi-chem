import { NextResponse } from "next/server";
import { z } from "zod";
import {
  difficultyLevelSchema,
  questionTypeSchema,
} from "@/lib/domain/question-schemas";
import { listQuestions } from "@/server/questions/repository";

const querySchema = z.object({
  exam: z.string().trim().min(1).max(64).optional(),
  subject: z.string().trim().min(1).max(64).optional(),
  chapter: z.string().trim().min(1).max(100).optional(),
  topic: z.string().trim().min(1).max(100).optional(),
  year: z.coerce.number().int().min(1970).max(2030).optional(),
  difficulty: difficultyLevelSchema.optional(),
  type: questionTypeSchema.optional(),
  authenticOnly: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = Object.fromEntries(
    Array.from(url.searchParams.entries()).filter(([, v]) => v !== ""),
  );

  const parsed = querySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid filter parameters.",
        issues: parsed.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const result = await listQuestions(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[GET /api/questions]", err);
    return NextResponse.json(
      { error: "Unable to query the question bank." },
      { status: 500 },
    );
  }
}
