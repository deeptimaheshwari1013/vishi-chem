import { NextResponse } from "next/server";
import { getQuestionSolution } from "@/server/questions/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  try {
    const solution = await getQuestionSolution(id);
    if (!solution) {
      return NextResponse.json(
        { error: "Solution not found for this question." },
        { status: 404 },
      );
    }
    return NextResponse.json(solution);
  } catch (err) {
    console.error("[GET /api/questions/:id/solution]", err);
    return NextResponse.json(
      { error: "Unable to load solution." },
      { status: 500 },
    );
  }
}
