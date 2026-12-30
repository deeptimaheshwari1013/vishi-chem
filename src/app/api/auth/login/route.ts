import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyPassword } from "@/server/auth/crypto";
import { createSession, isDatabaseConfigured } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { isTrustedOrigin } from "@/server/security/csrf";
import { rateLimiter } from "@/server/security/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = await rateLimiter.check(`auth:login:${ip}`, 20, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait and try again." },
      { status: 429 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        code: "DATABASE_NOT_CONFIGURED",
        error:
          "PostgreSQL is not configured yet. Add DATABASE_URL in .env.local to enable sign-in.",
      },
      { status: 503 },
    );
  }

  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.deletedAt) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const valid = await verifyPassword(user.passwordHash, parsed.data.password);
  if (!valid) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await createSession(user.id, request.headers.get("user-agent"));
  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      targetExams: user.targetExams,
    },
  });
}
