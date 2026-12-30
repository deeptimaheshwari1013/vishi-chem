import { NextResponse } from "next/server";
import { getCurrentUser, isDatabaseConfigured } from "@/server/auth/session";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      user: null,
      databaseConfigured: false,
    });
  }

  const user = await getCurrentUser();
  return NextResponse.json({
    user,
    databaseConfigured: true,
  });
}
