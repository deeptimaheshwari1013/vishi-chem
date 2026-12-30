import { NextResponse } from "next/server";
import { destroySession } from "@/server/auth/session";
import { isTrustedOrigin } from "@/server/security/csrf";

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ error: "Untrusted origin." }, { status: 403 });
  }
  await destroySession();
  return NextResponse.json({ ok: true });
}
