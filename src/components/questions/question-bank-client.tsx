"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Eye,
  Filter,
  FlaskConical,
  Lightbulb,
  PlaySquare,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  QuestionListItemDTO,
  QuestionListResult,
  TaxonomyTree,
} from "@/lib/domain/question-bank-types";
import {
  DIFFICULTY_META,
  QUESTION_TYPE_LABELS,
} from "@/lib/domain/labels";
import { RichMathText } from "@/components/math/rich-math-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface QuestionBankClientProps {
  taxonomy: TaxonomyTree;
  initialResult: QuestionListResult;
}

export function QuestionBankClient({
  taxonomy,
  initialResult,
}: QuestionBankClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [result, setResult] = useState<QuestionListResult>(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<QuestionListItemDTO | null>(
    null,
  );

  // Synced filter state derived from URL searchParams
  const exam = searchParams.get("exam") ?? "";
  const subject = searchParams.get("subject") ?? "";
  const chapter = searchParams.get("chapter") ?? "";
  const topic = searchParams.get("topic") ?? "";
  const year = searchParams.get("year") ?? "";
  const difficulty = searchParams.get("difficulty") ?? "";
  const type = searchParams.get("type") ?? "";
  const authenticOnly = searchParams.get("authenticOnly") === "true";
  const urlSearch = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  const [searchInput, setSearchInput] = useState(urlSearch);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  // Update URL search params cleanly (resets page unless explicitly set)
  const updateFilters = useCallback(
    (patch: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (!value) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `/questions?${qs}` : "/questions", { scroll: false });
    },
    [router, searchParams],
  );

  // Fetch filtered results from /api/questions whenever query params change
  useEffect(() => {
    const controller = new AbortController();
    const qs = searchParams.toString();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/questions${qs ? `?${qs}` : ""}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("Could not load questions.");
        }
        const data = (await res.json()) as QuestionListResult;
        setResult(data);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Unable to load matching questions. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [searchParams]);

  // Cascading options derived from taxonomy
  const availableSubjects = useMemo(() => {
    if (!exam) return taxonomy.subjects;
    const examObj = taxonomy.exams.find((e) => e.slug === exam);
    if (!examObj) return taxonomy.subjects;
    return taxonomy.subjects.filter((s) =>
      examObj.subjectSlugs.includes(s.slug),
    );
  }, [exam, taxonomy]);

  const availableChapters = useMemo(() => {
    const pool = subject
      ? availableSubjects.filter((s) => s.slug === subject)
      : availableSubjects;
    return pool.flatMap((s) => s.chapters);
  }, [availableSubjects, subject]);

  const availableTopics = useMemo(() => {
    if (!chapter) return [];
    const found = availableChapters.find((c) => c.slug === chapter);
    return found?.topics ?? [];
  }, [availableChapters, chapter]);

  const activeFilterChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (exam) {
      const label =
        taxonomy.exams.find((e) => e.slug === exam)?.shortName ?? exam;
      chips.push({
        key: "exam",
        label: `Exam: ${label}`,
        clear: () =>
          updateFilters({ exam: null, subject: null, chapter: null, topic: null }),
      });
    }
    if (subject) {
      const label =
        taxonomy.subjects.find((s) => s.slug === subject)?.name ?? subject;
      chips.push({
        key: "subject",
        label: `Subject: ${label}`,
        clear: () => updateFilters({ subject: null, chapter: null, topic: null }),
      });
    }
    if (chapter) {
      const label =
        availableChapters.find((c) => c.slug === chapter)?.name ?? chapter;
      chips.push({
        key: "chapter",
        label: `Chapter: ${label}`,
        clear: () => updateFilters({ chapter: null, topic: null }),
      });
    }
    if (topic) {
      const label =
        availableTopics.find((t) => t.slug === topic)?.name ?? topic;
      chips.push({
        key: "topic",
        label: `Topic: ${label}`,
        clear: () => updateFilters({ topic: null }),
      });
    }
    if (year) {
      chips.push({
        key: "year",
        label: `Year: ${year}`,
        clear: () => updateFilters({ year: null }),
      });
    }
    if (difficulty) {
      chips.push({
        key: "difficulty",
        label: `Level: ${difficulty}`,
        clear: () => updateFilters({ difficulty: null }),
      });
    }
    if (type) {
      chips.push({
        key: "type",
        label: `Format: ${QUESTION_TYPE_LABELS[type as keyof typeof QUESTION_TYPE_LABELS] ?? type}`,
        clear: () => updateFilters({ type: null }),
      });
    }
    if (authenticOnly) {
      chips.push({
        key: "authenticOnly",
        label: "Authentic PYQs only",
        clear: () => updateFilters({ authenticOnly: null }),
      });
    }
    if (urlSearch) {
      chips.push({
        key: "search",
        label: `Search: "${urlSearch}"`,
        clear: () => {
          setSearchInput("");
          updateFilters({ search: null });
        },
      });
    }
    return chips;
  }, [
    exam,
    subject,
    chapter,
    topic,
    year,
    difficulty,
    type,
    authenticOnly,
    urlSearch,
    taxonomy,
    availableChapters,
    availableTopics,
    updateFilters,
  ]);

  const clearAllFilters = () => {
    setSearchInput("");
    router.replace("/questions", { scroll: false });
  };

  const filterPanelContent = (
    <div className="space-y-5">
      {/* Exam */}
      <FilterSelect
        id="filter-exam"
        label="Examination"
        value={exam}
        onChange={(v) =>
          updateFilters({
            exam: v || null,
            subject: null,
            chapter: null,
            topic: null,
          })
        }
        placeholder="All Examinations"
        options={taxonomy.exams.map((e) => ({
          value: e.slug,
          label: `${e.shortName} (${e.questionCount})`,
        }))}
      />

      {/* Branch */}
      <FilterSelect
        id="filter-subject"
        label="Chemistry Branch"
        value={subject}
        onChange={(v) =>
          updateFilters({ subject: v || null, chapter: null, topic: null })
        }
        placeholder="All Branches"
        options={availableSubjects.map((s) => ({
          value: s.slug,
          label: s.name,
        }))}
      />

      {/* Chapter */}
      <FilterSelect
        id="filter-chapter"
        label="Chapter"
        value={chapter}
        onChange={(v) => updateFilters({ chapter: v || null, topic: null })}
        placeholder="All Chapters"
        options={availableChapters.map((c) => ({
          value: c.slug,
          label: c.name,
        }))}
      />

      {/* Topic (cascades from chapter) */}
      <FilterSelect
        id="filter-topic"
        label="Topic"
        value={topic}
        disabled={!chapter || availableTopics.length === 0}
        onChange={(v) => updateFilters({ topic: v || null })}
        placeholder={chapter ? "All Topics" : "Select a chapter first"}
        options={availableTopics.map((t) => ({
          value: t.slug,
          label: t.name,
        }))}
      />

      {/* Year */}
      <FilterSelect
        id="filter-year"
        label="Year"
        value={year}
        disabled={taxonomy.availableYears.length === 0}
        onChange={(v) => updateFilters({ year: v || null })}
        placeholder={
          taxonomy.availableYears.length > 0
            ? "All Years"
            : "No PYQ years imported yet"
        }
        options={taxonomy.availableYears.map((y) => ({
          value: String(y),
          label: String(y),
        }))}
      />

      {/* Difficulty */}
      <FilterSelect
        id="filter-difficulty"
        label="Question Level"
        value={difficulty}
        onChange={(v) => updateFilters({ difficulty: v || null })}
        placeholder="All Levels"
        options={[
          { value: "EASY", label: "Level 1 · Easy (Foundation / NEET)" },
          { value: "MEDIUM", label: "Level 2 · Medium (JEE Main)" },
          { value: "HARD", label: "Level 3 · Hard (JEE Advanced)" },
          { value: "OLYMPIAD", label: "Level 4 · Olympiad (NSEC / IOQC)" },
        ]}
      />

      {/* Question Type */}
      <FilterSelect
        id="filter-type"
        label="Question Type"
        value={type}
        onChange={(v) => updateFilters({ type: v || null })}
        placeholder="All Formats"
        options={Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => ({
          value,
          label,
        }))}
      />

      {/* Authentic PYQs toggle */}
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-canvas/70 px-3.5 py-2.5 text-sm">
        <span className="flex items-center gap-2 text-ink">
          <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
          Authentic PYQs only
        </span>
        <input
          type="checkbox"
          checked={authenticOnly}
          onChange={(e) =>
            updateFilters({
              authenticOnly: e.target.checked ? "true" : null,
            })
          }
          className="h-4 w-4 accent-[var(--accent)]"
        />
      </label>

      {activeFilterChips.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-full"
          onClick={clearAllFilters}
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-ink-muted">Question Level</p>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "", label: "All Levels" },
              { value: "EASY", label: "Easy · Foundation" },
              { value: "MEDIUM", label: "Medium · JEE Main" },
              { value: "HARD", label: "Hard · JEE Adv" },
              { value: "OLYMPIAD", label: "Olympiad · NSEC / IOQC" },
            ].map((lvl) => {
              const active = difficulty === lvl.value;
              return (
                <button
                  key={lvl.label}
                  type="button"
                  onClick={() => updateFilters({ difficulty: lvl.value || null })}
                  className={cn(
                    "cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-accent bg-accent text-accent-ink"
                      : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink",
                  )}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>
        </div>

      {/* Honest Mode Banner */}
      {result.mode === "sandbox" && (
        <div
          role="note"
          className="flex flex-col gap-2 rounded-2xl border border-hint/25 bg-hint-soft/65 px-5 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <Database
              className="mt-0.5 h-4 w-4 shrink-0 text-hint"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              <strong className="font-medium text-ink">
                Pure Chemistry Practice Engine Active ({result.total.toLocaleString()} matching):
              </strong>{" "}
              Generated with exact chemical formulas and step-by-step derivations
              for Physical, Inorganic, and Organic Chemistry. Strictly labelled as{" "}
              <span className="font-mono">Practice Drill</span> — zero fabricated PYQs.
            </p>
          </div>
          <Badge tone="hint" className="w-fit shrink-0">
            Chemistry Only
          </Badge>
        </div>
      )}

      {/* Search & Mobile Filter Trigger */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateFilters({ search: searchInput.trim() || null });
          }}
          className="relative flex-1"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by concept, chapter, code, or keyword..."
            aria-label="Search questions"
            className="h-11 w-full rounded-xl border border-border bg-surface pr-24 pl-10 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
          />
          <Button
            type="submit"
            size="sm"
            className="absolute top-1/2 right-1.5 -translate-y-1/2"
          >
            Search
          </Button>
        </form>

        <Button
          type="button"
          variant="secondary"
          className="lg:hidden"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters
          {activeFilterChips.length > 0 && (
            <Badge tone="accent" className="ml-1">
              {activeFilterChips.length}
            </Badge>
          )}
        </Button>
      </div>

      {/* Main Grid: Filter Sidebar + Results */}
      <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Question filters"
          className="hidden h-fit rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-24 lg:block"
        >
          <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-subtle">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Filter Bank
          </div>
          {filterPanelContent}
        </aside>

        {/* Results Column */}
        <section className="space-y-4">
          {/* Active Chips + Count */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">
              {loading ? (
                "Updating results..."
              ) : (
                <>
                  Showing{" "}
                  <strong className="font-semibold text-ink">
                    {result.items.length}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-semibold text-ink">
                    {result.total}
                  </strong>{" "}
                  {result.total === 1 ? "question" : "questions"}
                </>
              )}
            </p>

            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-accent/25 bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-accent-ink"
                  >
                    {chip.label}
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {error}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && result.items.length === 0 && (
            <Card className="space-y-3 py-12 text-center">
              <p className="font-serif text-xl font-medium text-ink">
                No matching questions found
              </p>
              <p className="mx-auto max-w-md text-sm text-ink-muted">
                {authenticOnly && result.mode === "sandbox"
                  ? "No authentic PYQs have been imported yet in sandbox preview mode. Uncheck 'Authentic PYQs only' to inspect concept demo items."
                  : "Try widening your chapter, difficulty, or search filters to see available questions."}
              </p>
              <div className="pt-2">
                <Button type="button" variant="secondary" onClick={clearAllFilters}>
                  Reset Filters
                </Button>
              </div>
            </Card>
          )}

          {/* Question Cards */}
          <div
            className={cn(
              "space-y-3.5 transition-opacity",
              loading && "opacity-60",
            )}
          >
            {result.items.map((item) => {
              const diff = DIFFICULTY_META[item.difficulty];
              return (
                <Card
                  key={item.id}
                  className="space-y-4 p-5 transition-colors hover:border-border-strong sm:p-6"
                >
                  {/* Top Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-medium text-ink-subtle">
                        {item.publicCode}
                      </span>
                      <Badge tone="accent">{item.examShortName}</Badge>
                      <Badge tone="outline">{item.subjectName}</Badge>
                      <Badge tone={diff.tone}>{diff.shortLabel}</Badge>
                      <Badge tone="neutral">
                        {QUESTION_TYPE_LABELS[item.questionType]}
                      </Badge>
                    </div>

                    {item.isAuthenticPyq ? (
                      <Badge tone="success">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        Verified PYQ{item.examYear ? ` · ${item.examYear}` : ""}
                      </Badge>
                    ) : (
                      <Badge tone="hint">
                        <FlaskConical className="h-3 w-3" aria-hidden="true" />
                        Practice Drill
                      </Badge>
                    )}
                  </div>

                  {/* Title & Safe KaTeX Prompt */}
                  <div className="space-y-1.5">
                    {item.title && (
                      <h2 className="font-serif text-lg font-medium tracking-tight text-ink sm:text-xl">
                        {item.title}
                      </h2>
                    )}
                    <RichMathText
                      content={item.promptMarkdown}
                      className="line-clamp-3 text-sm leading-relaxed text-ink-muted"
                    />
                  </div>

                  {/* Topics + Footer Actions */}
                  <div className="flex flex-col gap-3 border-t border-border pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-subtle">
                      <span>{item.chapterName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Lightbulb className="h-3.5 w-3.5 text-hint" aria-hidden="true" />
                        {item.hintCount} {item.hintCount === 1 ? "hint" : "hints"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FlaskConical
                          className="h-3.5 w-3.5 text-success"
                          aria-hidden="true"
                        />
                        {item.solutionStepCount} steps
                      </span>
                      {item.hasVideo && (
                        <span className="inline-flex items-center gap-1 text-accent">
                          <PlaySquare className="h-3.5 w-3.5" aria-hidden="true" />
                          Video
                        </span>
                      )}
                      <span className="font-mono">
                        +{item.scoringConfig.correctMarks} /{" "}
                        {item.scoringConfig.incorrectMarks}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewItem(item)}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Preview
                      </Button>
                      <Link
                        href={`/questions/${encodeURIComponent(item.id)}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-medium text-accent-ink transition-colors hover:bg-accent-hover"
                      >
                        Solve Problem
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination */}
          {result.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() =>
                  updateFilters({ page: String(Math.max(1, page - 1)) }, false)
                }
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Button>
              <span className="font-mono text-xs text-ink-subtle">
                Page {result.page} of {result.totalPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={page >= result.totalPages}
                onClick={() =>
                  updateFilters(
                    { page: String(Math.min(result.totalPages, page + 1)) },
                    false,
                  )
                }
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filter Sheet */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filter questions"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="absolute top-0 right-0 flex h-full w-full max-w-xs flex-col bg-surface shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border px-5 py-4">
                <span className="font-serif text-lg font-medium">
                  Filter Questions
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-ink-muted"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                {filterPanelContent}
              </div>
              <div className="border-t border-border p-4">
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Show {result.total} {result.total === 1 ? "Result" : "Results"}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Safe Stage-1 Question Preview Drawer */}
      <AnimatePresence>
        {previewItem && (
          <div className="fixed inset-0 z-50">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewItem(null)}
              className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Question preview"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="absolute top-0 right-0 flex h-full w-full max-w-xl flex-col bg-canvas shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-border bg-surface px-6 py-4">
                <div>
                  <span className="font-mono text-xs text-ink-subtle">
                    {previewItem.publicCode}
                  </span>
                  <h2 className="font-serif text-lg font-medium text-ink">
                    {previewItem.title ?? "Question Preview"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-ink-muted hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="accent">{previewItem.examShortName}</Badge>
                  <Badge tone="outline">{previewItem.subjectName}</Badge>
                  <Badge tone="neutral">
                    {QUESTION_TYPE_LABELS[previewItem.questionType]}
                  </Badge>
                  <Badge tone={DIFFICULTY_META[previewItem.difficulty].tone}>
                    {DIFFICULTY_META[previewItem.difficulty].shortLabel}
                  </Badge>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5">
                  <RichMathText
                    content={previewItem.promptMarkdown}
                    className="text-base leading-relaxed text-ink"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-surface p-3.5 text-xs">
                    <span className="font-mono uppercase tracking-wider text-ink-subtle">
                      Chapter &amp; Topics
                    </span>
                    <p className="mt-1 font-medium text-ink">
                      {previewItem.chapterName}
                    </p>
                    <p className="mt-0.5 text-ink-muted">
                      {previewItem.topics.map((t) => t.name).join(" · ")}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-surface p-3.5 text-xs">
                    <span className="font-mono uppercase tracking-wider text-ink-subtle">
                      Provenance
                    </span>
                    <p className="mt-1 font-medium text-ink">
                      {previewItem.isAuthenticPyq
                        ? `Authentic PYQ${previewItem.examYear ? ` (${previewItem.examYear})` : ""}`
                        : "Original Concept Demo (Not a PYQ)"}
                    </p>
                    <p className="mt-0.5 text-ink-muted">
                      {previewItem.sourceName ?? "Attribution pending"}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-accent/20 bg-accent-soft/60 p-4 text-sm text-ink-muted">
                  <p className="font-medium text-accent">
                    Answer key &amp; solution withheld (Anti-Spoiler Mode)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed">
                    Open the full 3-stage workspace to attempt the question,
                    unlock progressive hints, play the animated solution, or ask
                    the AI Tutor.
                  </p>
                  <Link
                    href={`/questions/${encodeURIComponent(previewItem.id)}`}
                    className="mt-3 inline-flex h-9 items-center justify-center rounded-xl bg-accent px-4 text-xs font-medium text-accent-ink transition-colors hover:bg-accent-hover"
                  >
                    Open Solving Workspace
                  </Link>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  placeholder,
  options,
  disabled = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-ink-muted"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20 disabled:cursor-not-allowed disabled:opacity-55"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
