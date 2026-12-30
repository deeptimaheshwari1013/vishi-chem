import { NextResponse } from "next/server";
import { getQuestionStageOne } from "@/server/questions/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: "Invalid question ID." }, { status: 400 });
  }

  try {
    const question = await getQuestionStageOne(id);
    if (!question) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }
    return NextResponse.json(question);
  } catch (err) {
    console.error("[GET /api/questions/:id]", err);
    return NextResponse.json(
      { error: "Unable to load question." },
      { status: 500 },
    );
  }
}
