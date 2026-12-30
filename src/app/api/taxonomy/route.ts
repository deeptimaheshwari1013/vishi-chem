import { NextResponse } from "next/server";
import { getTaxonomyTree } from "@/server/questions/repository";

export async function GET() {
  try {
    const tree = await getTaxonomyTree();
    return NextResponse.json(tree);
  } catch (err) {
    console.error("[GET /api/taxonomy]", err);
    return NextResponse.json(
      { error: "Unable to load syllabus taxonomy." },
      { status: 500 },
    );
  }
}
