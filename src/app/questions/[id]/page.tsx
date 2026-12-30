import { notFound } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { QuestionWorkspace } from "@/components/workspace/question-workspace";
import { getQuestionStageOne } from "@/server/questions/repository";

export const dynamic = "force-dynamic";

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const question = await getQuestionStageOne(id);
  if (!question) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />
      <main>
        <QuestionWorkspace question={question} />
      </main>
    </div>
  );
}
