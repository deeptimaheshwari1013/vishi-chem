import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isDatabaseConfigured } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { isTrustedOrigin } from "@/server/security/csrf";

const bodySchema = z.object({
  bookmarked: z.boolean(),
  listTag: z.string().trim().max(40).default("revision"),
  note: z.string().max(400).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }
  const { id } = await context.params;
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid bookmark payload." }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      bookmarked: parsed.data.bookmarked,
      persisted: false,
      mode: "local",
    });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({
      bookmarked: parsed.data.bookmarked,
      persisted: false,
      mode: "local",
    });
  }

  if (parsed.data.bookmarked) {
    await prisma.bookmark.upsert({
      where: { userId_questionId: { userId: user.id, questionId: id } },
      create: {
        userId: user.id,
        questionId: id,
        listTag: parsed.data.listTag,
        note: parsed.data.note ?? null,
      },
      update: {
        listTag: parsed.data.listTag,
        note: parsed.data.note ?? null,
      },
    });
  } else {
    await prisma.bookmark.deleteMany({
      where: { userId: user.id, questionId: id },
    });
  }

  return NextResponse.json({
    bookmarked: parsed.data.bookmarked,
    persisted: true,
    mode: "database",
  });
}
