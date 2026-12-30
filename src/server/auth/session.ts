import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/server/db/client";
import { getServerEnv } from "@/server/config/env";
import {
  generateSessionToken,
  hashSessionToken,
} from "@/server/auth/crypto";

export const SESSION_COOKIE_NAME = "vishwanath_chemistry_session";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  targetExams: string[];
  preferredLevel: string | null;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getServerEnv().DATABASE_URL);
}

/** Creates a SHA-256 hashed DB session and sets an HttpOnly cookie. */
export async function createSession(
  userId: string,
  userAgent?: string | null,
): Promise<{ expiresAt: Date }> {
  const env = getServerEnv();
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(
    Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      userAgent: userAgent?.slice(0, 255) ?? null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

/** Deletes the current session row from Postgres and clears the cookie. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken && isDatabaseConfigured()) {
    const tokenHash = hashSessionToken(rawToken);
    await prisma.session.deleteMany({ where: { tokenHash } }).catch(() => null);
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Resolves the currently signed-in user from the HttpOnly session cookie.
 * Returns null cleanly if unauthenticated or PostgreSQL is not configured.
 */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  if (!isDatabaseConfigured()) return null;

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          targetExams: true,
          preferredLevel: true,
          deletedAt: true,
        },
      },
    },
  });

  if (!session || session.expiresAt < new Date() || session.user.deletedAt) {
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role,
    targetExams: session.user.targetExams,
    preferredLevel: session.user.preferredLevel,
  };
}

export async function requireRole(
  allowed: UserRole[],
): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; response: NextResponse }
> {
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Database is not connected. Set DATABASE_URL in .env.local to enable authentication and admin actions.",
          code: "DATABASE_NOT_CONFIGURED",
        },
        { status: 503 },
      ),
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  if (!allowed.includes(user.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Insufficient permissions for this action." },
        { status: 403 },
      ),
    };
  }

  return { ok: true, user };
}
