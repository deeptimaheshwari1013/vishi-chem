import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/server/auth/crypto";
import { createSession, isDatabaseConfigured } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { isTrustedOrigin } from "@/server/security/csrf";
import { rateLimiter } from "@/server/security/rate-limit";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  targetExams: z.array(z.string().max(40)).max(6).default([]),
});

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = await rateLimiter.check(`auth:reg:${ip}`, 10, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      { status: 429 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        code: "DATABASE_NOT_CONFIGURED",
        error:
          "PostgreSQL is not configured yet. Add DATABASE_URL in .env.local and run `npm run db:migrate` to enable student accounts.",
      },
      { status: 503 },
    );
  }

  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your name, email, and password (min 8 characters)." },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "Unable to create account with these details." },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      role: "STUDENT",
      targetExams: parsed.data.targetExams,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      targetExams: true,
    },
  });

  await createSession(user.id, request.headers.get("user-agent"));
  return NextResponse.json({ user }, { status: 201 });
}
