import Link from "next/link";
import { ArrowRight, Database, FlaskConical, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EXAM_CATEGORY_LABELS } from "@/lib/domain/labels";
import { getTaxonomyTree } from "@/server/questions/repository";

export const dynamic = "force-dynamic";

export default async function ExamsPage() {
  const tree = await getTaxonomyTree();
  const subjectNameBySlug = new Map(
    tree.subjects.map((sub) => [sub.slug, sub.name]),
  );

  const categories = ["MEDICAL", "ENGINEERING", "OLYMPIAD"] as const;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />

      <main className="mx-auto max-w-7xl space-y-10 px-5 py-10 sm:px-6 sm:py-14">
        {/* Page Heading */}
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Chemistry Examination Tracks
            </p>
            <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              Choose your Chemistry examination level
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Pure Chemistry across Physical, Organic, and Inorganic branches —
              strictly organized by exam level (NEET Foundation, JEE Main, JEE
              Advanced, NSEC, and IOQC).
            </p>
          </div>

          <Link
            href="/questions"
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            Browse All Questions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        {/* Honest Data Source Banner */}
        {tree.mode === "sandbox" && (
          <div
            role="note"
            className="flex flex-col gap-2 rounded-2xl border border-hint/25 bg-hint-soft/65 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <Database
                className="mt-0.5 h-4 w-4 shrink-0 text-hint"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium text-ink">
                  Pure Chemistry Practice Engine Active (30,000+ exact problems)
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  Counts below combine curated Chemistry problems with our
                  parametric exact-formula generator (strictly labelled{" "}
                  <span className="font-mono">Practice Drill · Not a PYQ</span>).
                  Connect <span className="font-mono">DATABASE_URL</span> to import
                  authentic PYQ papers anytime.
                </p>
              </div>
            </div>
            <Badge tone="hint" className="w-fit shrink-0">
              0 fabricated PYQs
            </Badge>
          </div>
        )}

        {/* Categorized Exam Cards */}
        <div className="space-y-12">
          {categories.map((category) => {
            const groupExams = tree.exams.filter((e) => e.category === category);
            if (groupExams.length === 0) return null;

            return (
              <section key={category} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-serif text-2xl font-medium tracking-tight">
                    {EXAM_CATEGORY_LABELS[category]}
                  </h2>
                  <span className="h-px flex-1 bg-border" aria-hidden="true" />
                </div>

                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {groupExams.map((exam) => (
                    <Card
                      key={exam.slug}
                      className="flex h-full flex-col justify-between gap-6 transition-all hover:border-border-strong hover:shadow-[0_12px_32px_-24px_rgba(24,24,24,0.25)]"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-serif text-2xl font-medium tracking-tight">
                              {exam.shortName}
                            </h3>
                            <p className="mt-0.5 text-xs text-ink-subtle">
                              {exam.name}
                            </p>
                          </div>
                          <Badge
                            tone={exam.category === "OLYMPIAD" ? "hint" : "accent"}
                          >
                            {exam.questionCount.toLocaleString()}{" "}
                            {exam.questionCount === 1 ? "item" : "items"}
                          </Badge>
                        </div>

                        <p className="text-sm leading-relaxed text-ink-muted">
                          {exam.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {exam.subjectSlugs.map((slug) => (
                            <Badge key={slug} tone="outline">
                              {subjectNameBySlug.get(slug) ?? slug}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                        <div className="flex items-center gap-1.5 text-xs text-ink-subtle">
                          {exam.authenticPyqCount > 0 ? (
                            <>
                              <ShieldCheck
                                className="h-3.5 w-3.5 text-success"
                                aria-hidden="true"
                              />
                              <span>{exam.authenticPyqCount} verified PYQs</span>
                            </>
                          ) : (
                            <>
                              <FlaskConical
                                className="h-3.5 w-3.5 text-hint"
                                aria-hidden="true"
                              />
                              <span>Exact Practice Drills</span>
                            </>
                          )}
                        </div>

                        <Link
                          href={`/questions?exam=${encodeURIComponent(exam.slug)}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-accent-ink"
                        >
                          Open Bank
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
