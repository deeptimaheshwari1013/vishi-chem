import { NextResponse } from "next/server";
import { getQuestionHint } from "@/server/questions/repository";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const url = new URL(request.url);
  const level = Number(url.searchParams.get("level") ?? "1");

  if (!Number.isInteger(level) || level < 1 || level > 10) {
    return NextResponse.json(
      { error: "Invalid hint level requested." },
      { status: 400 },
    );
  }

  try {
    const hint = await getQuestionHint(id, level);
    if (!hint) {
      return NextResponse.json(
        { error: "Hint level not available for this question." },
        { status: 404 },
      );
    }
    return NextResponse.json(hint);
  } catch (err) {
    console.error("[GET /api/questions/:id/hints]", err);
    return NextResponse.json(
      { error: "Unable to load hint." },
      { status: 500 },
    );
  }
}
