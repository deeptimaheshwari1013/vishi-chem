import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { isTrustedOrigin } from "@/server/security/csrf";

const profileSchema = z.object({
  platformName: z.string().trim().min(2).max(60),
  creatorName: z.string().trim().max(100).nullable().optional(),
  creatorTagline: z.string().trim().max(140).nullable().optional(),
  creatorBio: z.string().trim().max(1500).nullable().optional(),
  creatorMotivation: z.string().trim().max(1500).nullable().optional(),
  creatorPhotoKey: z.string().trim().max(300).nullable().optional(),
  socialLinksJson: z
    .array(
      z.object({
        platform: z.string().max(40),
        label: z.string().max(80),
        url: z.string().url().nullable(),
      }),
    )
    .max(8)
    .optional(),
});

export async function GET() {
  const auth = await requireRole(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const profile = await prisma.siteProfile.findUnique({
    where: { id: "default" },
  });
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }
  const auth = await requireRole(["ADMIN"]);
  if (!auth.ok) return auth.response;

  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid profile payload." }, { status: 400 });
  }

  const profile = await prisma.siteProfile.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      platformName: parsed.data.platformName,
      creatorName: parsed.data.creatorName ?? null,
      creatorTagline: parsed.data.creatorTagline ?? null,
      creatorBio: parsed.data.creatorBio ?? null,
      creatorMotivation: parsed.data.creatorMotivation ?? null,
      creatorPhotoKey: parsed.data.creatorPhotoKey ?? null,
      socialLinksJson: parsed.data.socialLinksJson ?? [],
    },
    update: {
      platformName: parsed.data.platformName,
      creatorName: parsed.data.creatorName ?? null,
      creatorTagline: parsed.data.creatorTagline ?? null,
      creatorBio: parsed.data.creatorBio ?? null,
      creatorMotivation: parsed.data.creatorMotivation ?? null,
      creatorPhotoKey: parsed.data.creatorPhotoKey ?? null,
      socialLinksJson: parsed.data.socialLinksJson ?? [],
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: auth.user.id,
      action: "SITE_PROFILE_UPDATED",
      entityType: "SiteProfile",
      entityId: "default",
    },
  });

  return NextResponse.json({ profile });
}
