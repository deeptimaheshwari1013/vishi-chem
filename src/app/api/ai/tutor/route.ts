import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildTutorSystemPrompt,
  generateGeminiTutorReply,
} from "@/server/ai/tutor-service";
import { getCurrentUser } from "@/server/auth/session";
import { getServerEnv } from "@/server/config/env";
import { getServerQuestionById } from "@/server/questions/repository";
import { isTrustedOrigin } from "@/server/security/csrf";
import { rateLimiter } from "@/server/security/rate-limit";

const tutorRequestSchema = z.object({
  questionId: z.string().min(1).max(100),
  stageContext: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  maxHintLevelSeen: z.number().int().min(0).max(10).default(0),
  message: z.string().trim().min(1).max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      }),
    )
    .max(16)
    .default([]),
});

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted request origin." }, { status: 403 });
  }

  const parsed = tutorRequestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid doubt or question." },
      { status: 400 },
    );
  }

  const user = await getCurrentUser();
  const forwardedIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rateKey = user ? `ai:user:${user.id}` : `ai:ip:${forwardedIp}`;
  const env = getServerEnv();

  // Sliding-window rate limit (12 requests per minute + daily limit check)
  const burst = await rateLimiter.check(`${rateKey}:min`, 12, 60_000);
  if (!burst.allowed) {
    return NextResponse.json(
      { error: "Too many tutor messages. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  if (!env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        code: "AI_NOT_CONFIGURED",
        error:
          "AI Personal Tutor is wired server-side and ready, but GEMINI_API_KEY is not set in .env.local yet. Add your Gemini API key to activate live tutoring.",
      },
      { status: 503 },
    );
  }

  try {
    const loaded = await getServerQuestionById(parsed.data.questionId);
    if (!loaded) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const systemPrompt = buildTutorSystemPrompt({
      question: loaded.record,
      stageContext: parsed.data.stageContext,
      maxHintLevelSeen: parsed.data.maxHintLevelSeen,
    });

    const reply = await generateGeminiTutorReply({
      systemPrompt,
      history: parsed.data.history,
      userMessage: parsed.data.message,
    });

    return NextResponse.json({
      reply: reply.text,
      modelId: reply.modelId,
      disclaimer:
        "AI-generated explanation — verify against the official verified solution.",
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : "UNKNOWN";
    if (code === "AI_NOT_CONFIGURED") {
      return NextResponse.json(
        { code, error: "GEMINI_API_KEY is missing in .env.local." },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "The AI tutor could not generate a response right now." },
      { status: 502 },
    );
  }
}
