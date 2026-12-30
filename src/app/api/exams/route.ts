import { NextResponse } from "next/server";
import { getTaxonomyTree } from "@/server/questions/repository";

export async function GET() {
  try {
    const tree = await getTaxonomyTree();
    return NextResponse.json({
      mode: tree.mode,
      exams: tree.exams,
    });
  } catch (err) {
    console.error("[GET /api/exams]", err);
    return NextResponse.json(
      { error: "Unable to load examination catalog." },
      { status: 500 },
    );
  }
}
