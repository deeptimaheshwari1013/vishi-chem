import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { QuestionBankClient } from "@/components/questions/question-bank-client";
import {
  difficultyLevelSchema,
  questionTypeSchema,
} from "@/lib/domain/question-schemas";
import { getTaxonomyTree, listQuestions } from "@/server/questions/repository";

export const dynamic = "force-dynamic";

interface QuestionsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function QuestionsPage({
  searchParams,
}: QuestionsPageProps) {
  const sp = await searchParams;
  const rawDifficulty = firstParam(sp.difficulty);
  const rawType = firstParam(sp.type);
  const rawYear = Number(firstParam(sp.year));
  const rawPage = Number(firstParam(sp.page));

  const parsedDifficulty = difficultyLevelSchema.safeParse(rawDifficulty);
  const parsedType = questionTypeSchema.safeParse(rawType);

  const [taxonomy, initialResult] = await Promise.all([
    getTaxonomyTree(),
    listQuestions({
      exam: firstParam(sp.exam),
      subject: firstParam(sp.subject),
      chapter: firstParam(sp.chapter),
      topic: firstParam(sp.topic),
      year: Number.isInteger(rawYear) && rawYear >= 1970 ? rawYear : undefined,
      difficulty: parsedDifficulty.success ? parsedDifficulty.data : undefined,
      type: parsedType.success ? parsedType.data : undefined,
      authenticOnly: firstParam(sp.authenticOnly) === "true",
      search: firstParam(sp.search),
      page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
    }),
  ]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-10 sm:px-6 sm:py-12">
        <div className="space-y-2">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Chemistry Question Bank
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            Browse Chemistry problems by level &amp; branch
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Pure Chemistry across Physical, Organic, and Inorganic branches —
            organized into Foundation (NEET), JEE Main, JEE Advanced, and
            Olympiad (NSEC / IOQC) levels.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-border bg-surface p-8 text-sm text-ink-muted">
              Loading question bank...
            </div>
          }
        >
          <QuestionBankClient
            taxonomy={taxonomy}
            initialResult={initialResult}
          />
        </Suspense>
      </main>
    </div>
  );
}
