import { NextResponse } from "next/server";
import { z } from "zod";
import { extractYouTubeVideoId } from "@/lib/utils";
import { requireRole } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { isTrustedOrigin } from "@/server/security/csrf";

const patchQuestionSchema = z.object({
  id: z.string().min(1),
  youtubeUrlOrId: z.string().max(300).nullable().optional(),
  youtubeStartSec: z.number().int().min(0).max(36000).nullable().optional(),
  videoTitle: z.string().max(180).nullable().optional(),
  status: z
    .enum(["DRAFT", "IN_REVIEW", "VERIFIED", "PUBLISHED", "ARCHIVED"])
    .optional(),
});

export async function GET() {
  const auth = await requireRole(["ADMIN", "REVIEWER"]);
  if (!auth.ok) return auth.response;

  const questions = await prisma.question.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      publicCode: true,
      title: true,
      status: true,
      isAuthenticPyq: true,
      examYear: true,
      questionType: true,
      difficulty: true,
      youtubeVideoId: true,
      videoTitle: true,
      updatedAt: true,
      exam: { select: { shortName: true } },
      subject: { select: { name: true } },
    },
  });

  return NextResponse.json({ questions });
}

export async function PATCH(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }

  const auth = await requireRole(["ADMIN", "REVIEWER"]);
  if (!auth.ok) return auth.response;

  const parsed = patchQuestionSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.youtubeUrlOrId !== undefined) {
    data.youtubeVideoId = parsed.data.youtubeUrlOrId
      ? extractYouTubeVideoId(parsed.data.youtubeUrlOrId)
      : null;
  }
  if (parsed.data.youtubeStartSec !== undefined) {
    data.youtubeStartSec = parsed.data.youtubeStartSec;
  }
  if (parsed.data.videoTitle !== undefined) {
    data.videoTitle = parsed.data.videoTitle;
  }
  if (parsed.data.status !== undefined) {
    if (parsed.data.status === "PUBLISHED" && auth.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only administrators may publish questions." },
        { status: 403 },
      );
    }
    data.status = parsed.data.status;
    if (parsed.data.status === "VERIFIED") {
      data.verifiedById = auth.user.id;
      data.verifiedAt = new Date();
    }
    if (parsed.data.status === "PUBLISHED") {
      data.publishedAt = new Date();
    }
  }

  const updated = await prisma.question.update({
    where: { id: parsed.data.id },
    data,
    select: {
      id: true,
      publicCode: true,
      status: true,
      youtubeVideoId: true,
      videoTitle: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "QUESTION_UPDATED",
      entityType: "Question",
      entityId: updated.id,
      diffJson: data as object,
    },
  });

  return NextResponse.json({ question: updated });
}
