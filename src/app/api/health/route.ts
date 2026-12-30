import { NextResponse } from "next/server";
import { getCapabilityStatus } from "@/server/config/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    capabilities: getCapabilityStatus(),
  });
}
