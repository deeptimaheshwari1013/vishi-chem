"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Bot,
  Clock,
  FlaskConical,
  Lightbulb,
  PlaySquare,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import type { StudentResponse } from "@/lib/domain/question-schemas";
import type {
  QuestionHintDTO,
  QuestionSolutionDTO,
  QuestionStageOneDTO,
} from "@/server/questions/repository";
import type { GradingResult } from "@/server/attempts/scoring";
import {
  DIFFICULTY_META,
  QUESTION_TYPE_LABELS,
} from "@/lib/domain/labels";
import { RichMathText } from "@/components/math/rich-math-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatDuration } from "@/lib/utils";
import { SolutionPlayer } from "./solution-player";
import { VideoModal } from "./video-modal";
import { AiTutorDrawer } from "./ai-tutor-drawer";

interface LocalBookmarkEntry {
  questionId: string;
  publicCode: string;
  title: string | null;
  examShortName: string;
  subjectName: string;
  savedAt: string;
}

interface LocalAttemptEntry {
  questionId: string;
  publicCode: string;
  title: string | null;
  examShortName: string;
  subjectName: string;
  chapterName: string;
  isCorrect: boolean | null;
  scoreAwarded: number;
  timeSpentSec: number;
  attemptedAt: string;
}

const BOOKMARKS_KEY = "vishwanath-chemistry-local-bookmarks";
const ATTEMPTS_KEY = "vishwanath-chemistry-local-attempts";

export function QuestionWorkspace({
  question,
}: {
  question: QuestionStageOneDTO;
}) {
  // Elapsed timer
  const [seconds, setSeconds] = useState(0);
  const [timerPaused, setTimerPaused] = useState(false);

  // Stage 1 response states across all 6 question formats
  const [singleChoice, setSingleChoice] = useState<string>("");
  const [multiChoice, setMultiChoice] = useState<string[]>([]);
  const [numericalInput, setNumericalInput] = useState<string>("");
  const [matchPairs, setMatchPairs] = useState<Record<string, string[]>>({});
  const [subjectiveText, setSubjectiveText] = useState<string>("");
  const [checkedCheckpoints, setCheckedCheckpoints] = useState<string[]>([]);
  const [rubricCheckpoints, setRubricCheckpoints] = useState<
    { id: string; description: string; marks: number }[] | null
  >(null);

  const [submitting, setSubmitting] = useState(false);
  const [grading, setGrading] = useState<GradingResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Stage 2 progressive hints
  const [hints, setHints] = useState<QuestionHintDTO[]>([]);
  const [loadingHint, setLoadingHint] = useState(false);

  // Stage 3 animated solution
  const [solution, setSolution] = useState<QuestionSolutionDTO | null>(null);
  const [loadingSolution, setLoadingSolution] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Bookmark, Video Modal, AI Tutor Drawer
  const [bookmarked, setBookmarked] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      if (raw) {
        const list = JSON.parse(raw) as LocalBookmarkEntry[];
        setBookmarked(list.some((b) => b.questionId === question.id));
      }
    } catch {
      // Ignore storage errors
    }
  }, [question.id]);

  useEffect(() => {
    if (timerPaused) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerPaused]);

  const activeStage: 1 | 2 | 3 = showSolution
    ? 3
    : hints.length > 0
      ? 2
      : 1;

  const canSubmit = (() => {
    switch (question.options.kind) {
      case "MCQ_SINGLE":
      case "ASSERTION_REASON":
        return singleChoice.length > 0;
      case "MCQ_MULTI":
        return multiChoice.length > 0;
      case "NUMERICAL":
        return numericalInput.trim() !== "" && Number.isFinite(Number(numericalInput));
      case "MATCH_FOLLOWING":
        return question.options.columnA.every(
          (row) => (matchPairs[row.id] ?? []).length > 0,
        );
      case "SUBJECTIVE":
        return subjectiveText.trim().length > 0 || checkedCheckpoints.length > 0;
    }
  })();

  const buildResponsePayload = (): StudentResponse | null => {
    switch (question.options.kind) {
      case "MCQ_SINGLE":
        return singleChoice ? { kind: "MCQ_SINGLE", selectedOptionId: singleChoice } : null;
      case "ASSERTION_REASON":
        return singleChoice ? { kind: "ASSERTION_REASON", selectedOptionId: singleChoice } : null;
      case "MCQ_MULTI":
        return multiChoice.length > 0
          ? { kind: "MCQ_MULTI", selectedOptionIds: multiChoice }
          : null;
      case "NUMERICAL": {
        const num = Number(numericalInput);
        return Number.isFinite(num) ? { kind: "NUMERICAL", value: num } : null;
      }
      case "MATCH_FOLLOWING":
        return { kind: "MATCH_FOLLOWING", pairs: matchPairs };
      case "SUBJECTIVE":
        return {
          kind: "SUBJECTIVE",
          writtenResponse: subjectiveText,
          checkedCheckpointIds: checkedCheckpoints,
        };
    }
  };

  const handleSubmit = async (overrideCheckpoints?: string[]) => {
    const payload = buildResponsePayload();
    if (!payload) return;
    if (overrideCheckpoints && payload.kind === "SUBJECTIVE") {
      payload.checkedCheckpointIds = overrideCheckpoints;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`/api/questions/${encodeURIComponent(question.id)}/attempt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          response: payload,
          maxHintLevelUsed: hints.length,
          solutionRevealed: showSolution,
          timeSpentSec: seconds,
        }),
      });
      const data = (await res.json()) as {
        grading?: GradingResult;
        rubricCheckpoints?: { id: string; description: string; marks: number }[];
        error?: string;
        persisted?: boolean;
      };
      if (!res.ok || !data.grading) {
        setSubmitError(data.error ?? "Unable to evaluate your attempt.");
        return;
      }
      setGrading(data.grading);
      setTimerPaused(true);
      if (data.rubricCheckpoints) setRubricCheckpoints(data.rubricCheckpoints);

      // Save local guest progress mirror so Dashboard/Analytics stay informative
      if (!data.persisted) {
        try {
          const prev = JSON.parse(
            window.localStorage.getItem(ATTEMPTS_KEY) ?? "[]",
          ) as LocalAttemptEntry[];
          const entry: LocalAttemptEntry = {
            questionId: question.id,
            publicCode: question.publicCode,
            title: question.title,
            examShortName: question.examShortName,
            subjectName: question.subjectName,
            chapterName: question.chapterName,
            isCorrect: data.grading.isCorrect,
            scoreAwarded: data.grading.scoreAwarded,
            timeSpentSec: seconds,
            attemptedAt: new Date().toISOString(),
          };
          window.localStorage.setItem(
            ATTEMPTS_KEY,
            JSON.stringify([entry, ...prev].slice(0, 100)),
          );
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch {
      setSubmitError("Network error while submitting attempt.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSingleChoice("");
    setMultiChoice([]);
    setNumericalInput("");
    setMatchPairs({});
    setSubjectiveText("");
    setCheckedCheckpoints([]);
    setRubricCheckpoints(null);
    setGrading(null);
    setSubmitError(null);
    setSeconds(0);
    setTimerPaused(false);
  };

  const handleUnlockNextHint = async () => {
    const nextLevel = hints.length + 1;
    if (nextLevel > question.hintLevels.length || loadingHint) return;
    setLoadingHint(true);
    try {
      const res = await fetch(
        `/api/questions/${encodeURIComponent(question.id)}/hints?level=${nextLevel}`,
      );
      if (res.ok) {
        const hint = (await res.json()) as QuestionHintDTO;
        setHints((prev) => [...prev, hint]);
      }
    } finally {
      setLoadingHint(false);
    }
  };

  const handleRevealSolution = async () => {
    if (solution) {
      setShowSolution(true);
      setTimerPaused(true);
      return;
    }
    setLoadingSolution(true);
    try {
      const res = await fetch(
        `/api/questions/${encodeURIComponent(question.id)}/solution`,
      );
      if (res.ok) {
        const data = (await res.json()) as QuestionSolutionDTO;
        setSolution(data);
        setShowSolution(true);
        setTimerPaused(true);
      }
    } finally {
      setLoadingSolution(false);
    }
  };

  const handleToggleBookmark = async () => {
    const next = !bookmarked;
    setBookmarked(next);
    try {
      const prev = JSON.parse(
        window.localStorage.getItem(BOOKMARKS_KEY) ?? "[]",
      ) as LocalBookmarkEntry[];
      const filtered = prev.filter((b) => b.questionId !== question.id);
      const updated = next
        ? [
            {
              questionId: question.id,
              publicCode: question.publicCode,
              title: question.title,
              examShortName: question.examShortName,
              subjectName: question.subjectName,
              savedAt: new Date().toISOString(),
            },
            ...filtered,
          ]
        : filtered;
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage error
    }
    await fetch(`/api/questions/${encodeURIComponent(question.id)}/bookmark`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookmarked: next }),
    }).catch(() => null);
  };

  const diff = DIFFICULTY_META[question.difficulty];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-8 sm:px-6 sm:py-10">
      {/* Compact Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/questions"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Question Bank
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTimerPaused((p) => !p)}
            title={timerPaused ? "Resume timer" : "Pause timer"}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-surface px-3 font-mono text-xs text-ink-muted transition-colors hover:text-ink"
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDuration(seconds)}
          </button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleToggleBookmark}
            aria-pressed={bookmarked}
          >
            {bookmarked ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Saved
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Revisit Later
              </>
            )}
          </Button>

          {question.youtubeVideoId && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setVideoOpen(true)}
            >
              <PlaySquare className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Watch Video Explanation
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => setTutorOpen(true)}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            Ask AI Tutor
          </Button>
        </div>
      </div>

      {/* Stage 1: Question Card */}
      <Card className="space-y-6 p-6 sm:p-8">
        {/* Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-ink-subtle">
              {question.publicCode}
            </span>
            <Badge tone="accent">{question.examShortName}</Badge>
            <Badge tone="outline">{question.subjectName}</Badge>
            <Badge tone={diff.tone}>{diff.label}</Badge>
            <Badge tone="neutral">
              {QUESTION_TYPE_LABELS[question.questionType]}
            </Badge>
          </div>

          {question.isAuthenticPyq ? (
            <Badge tone="success">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Authentic PYQ{question.examYear ? ` · ${question.examYear}` : ""}
            </Badge>
          ) : (
            <Badge tone="hint">
              <FlaskConical className="h-3 w-3" aria-hidden="true" />
              Concept Demo / Practice Drill (Not a PYQ)
            </Badge>
          )}
        </div>

        {/* Title & Prompt */}
        <div className="space-y-3">
          {question.title && (
            <h1 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              {question.title}
            </h1>
          )}
          <div className="text-xs text-ink-subtle">
            {question.chapterName} · {question.topics.map((t) => t.name).join(" • ")} · Marking:{" "}
            <span className="font-mono">
              +{question.scoringConfig.correctMarks} / {question.scoringConfig.incorrectMarks}
            </span>
          </div>
          <RichMathText
            content={question.promptMarkdown}
            className="text-base leading-relaxed text-ink sm:text-[17px]"
          />
        </div>

        {/* Question-Type Specific Input UI */}
        <div className="space-y-4 pt-2">
          {question.options.kind === "MCQ_SINGLE" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.choices.map((c) => {
                const selected = singleChoice === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSingleChoice(c.id);
                      setGrading(null);
                    }}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                      selected
                        ? "border-accent bg-accent-soft text-ink"
                        : "border-border bg-canvas/60 text-ink hover:border-border-strong",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-medium",
                        selected
                          ? "bg-accent text-accent-ink"
                          : "border border-border bg-surface text-ink-muted",
                      )}
                    >
                      {c.label}
                    </span>
                    <RichMathText content={c.contentMarkdown} className="text-sm" />
                  </button>
                );
              })}
            </div>
          )}

          {question.options.kind === "MCQ_MULTI" && (
            <div className="space-y-2.5">
              <p className="text-xs text-ink-subtle">
                Select one or more options.{" "}
                {question.scoringConfig.partialCreditMode === "jee_adv_multi" &&
                  "JEE Advanced partial credit applies."}
              </p>
              <div className="grid gap-3">
                {question.options.choices.map((c) => {
                  const selected = multiChoice.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setMultiChoice((prev) =>
                          prev.includes(c.id)
                            ? prev.filter((id) => id !== c.id)
                            : [...prev, c.id],
                        );
                        setGrading(null);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                        selected
                          ? "border-accent bg-accent-soft text-ink"
                          : "border-border bg-canvas/60 text-ink hover:border-border-strong",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-medium",
                          selected
                            ? "bg-accent text-accent-ink"
                            : "border border-border bg-surface text-ink-muted",
                        )}
                      >
                        {c.label}
                      </span>
                      <RichMathText content={c.contentMarkdown} className="text-sm" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {question.options.kind === "ASSERTION_REASON" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-surface-subtle/60 p-4">
                  <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-accent">
                    Assertion (A)
                  </p>
                  <RichMathText
                    content={question.options.assertionMarkdown}
                    className="text-sm leading-relaxed text-ink"
                  />
                </div>
                <div className="rounded-2xl border border-border bg-surface-subtle/60 p-4">
                  <p className="mb-1 font-mono text-[11px] uppercase tracking-wider text-hint">
                    Reason (R)
                  </p>
                  <RichMathText
                    content={question.options.reasonMarkdown}
                    className="text-sm leading-relaxed text-ink"
                  />
                </div>
              </div>
              <div className="grid gap-2.5">
                {question.options.choices.map((c) => {
                  const selected = singleChoice === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSingleChoice(c.id);
                        setGrading(null);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors",
                        selected
                          ? "border-accent bg-accent-soft"
                          : "border-border bg-canvas/60 hover:border-border-strong",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-medium",
                          selected
                            ? "bg-accent text-accent-ink"
                            : "border border-border bg-surface text-ink-muted",
                        )}
                      >
                        {c.label}
                      </span>
                      <span className="text-sm text-ink">{c.contentMarkdown}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {question.options.kind === "NUMERICAL" && (
            <div className="max-w-sm space-y-2">
              <label
                htmlFor="numerical-answer"
                className="block text-xs font-medium text-ink-muted"
              >
                Numerical Answer
                {question.options.unit ? ` (${question.options.unit})` : ""}
              </label>
              <input
                id="numerical-answer"
                type="number"
                step="any"
                value={numericalInput}
                onChange={(e) => {
                  setNumericalInput(e.target.value);
                  setGrading(null);
                }}
                placeholder={question.options.inputHint ?? "Enter your numerical value"}
                className="h-12 w-full rounded-xl border border-border bg-canvas px-4 font-mono text-base text-ink focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
              />
            </div>
          )}

          {question.options.kind === "MATCH_FOLLOWING" && (
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-border bg-surface-subtle/40 p-4 space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
                    {question.options.columnALabel}
                  </p>
                  {question.options.columnA.map((item) => (
                    <div key={item.id} className="text-sm text-ink">
                      <strong className="font-mono text-accent">{item.label}.</strong>{" "}
                      {item.contentMarkdown}
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-border bg-surface-subtle/40 p-4 space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-subtle">
                    {question.options.columnBLabel}
                  </p>
                  {question.options.columnB.map((item) => (
                    <div key={item.id} className="text-sm text-ink">
                      <strong className="font-mono text-hint">{item.label}.</strong>{" "}
                      {item.contentMarkdown}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                {question.options.columnA.map((row) => (
                  <label
                    key={row.id}
                    className="space-y-1 rounded-xl border border-border bg-canvas p-3 text-xs"
                  >
                    <span className="font-mono font-medium text-ink">
                      Match {row.label} ({row.contentMarkdown})
                    </span>
                    <select
                      value={matchPairs[row.id]?.[0] ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setMatchPairs((prev) => ({
                          ...prev,
                          [row.id]: val ? [val] : [],
                        }));
                        setGrading(null);
                      }}
                      className="h-9 w-full rounded-lg border border-border bg-surface px-2.5 text-sm text-ink"
                    >
                      <option value="">Select...</option>
                      {question.options.kind === "MATCH_FOLLOWING" &&
                        question.options.columnB.map((colB) => (
                          <option key={colB.id} value={colB.id}>
                            {colB.label} — {colB.contentMarkdown}
                          </option>
                        ))}
                    </select>
                  </label>
                ))}
              </div>
            </div>
          )}

          {question.options.kind === "SUBJECTIVE" && (
            <div className="space-y-3">
              {question.options.answerGuidelines && (
                <p className="text-xs text-ink-subtle">
                  {question.options.answerGuidelines} (Max {question.options.maxMarks} marks)
                </p>
              )}
              <textarea
                rows={5}
                value={subjectiveText}
                onChange={(e) => setSubjectiveText(e.target.value)}
                placeholder="Write your derivation, reasoning, or key checkpoints here before checking the rubric..."
                className="w-full rounded-2xl border border-border bg-canvas p-4 text-sm text-ink placeholder:text-ink-subtle focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
              />
              {rubricCheckpoints && (
                <div className="space-y-2 rounded-2xl border border-accent/20 bg-accent-soft/45 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                    Self-Assessment Rubric
                  </p>
                  {rubricCheckpoints.map((cp) => {
                    const checked = checkedCheckpoints.includes(cp.id);
                    return (
                      <label
                        key={cp.id}
                        className="flex cursor-pointer items-start gap-2.5 text-sm text-ink"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? checkedCheckpoints.filter((id) => id !== cp.id)
                              : [...checkedCheckpoints, cp.id];
                            setCheckedCheckpoints(next);
                            void handleSubmit(next);
                          }}
                          className="mt-1 h-4 w-4 accent-[var(--accent)]"
                        />
                        <span>
                          {cp.description}{" "}
                          <span className="font-mono text-xs text-ink-subtle">
                            ({cp.marks}m)
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Grading Verdict Banner */}
        {submitError && (
          <div role="alert" className="rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
            {submitError}
          </div>
        )}

        {grading && (
          <div
            role="status"
            className={cn(
              "flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-sm",
              grading.isCorrect === true
                ? "border-success/30 bg-success-soft text-success"
                : grading.isPartiallyCorrect
                  ? "border-hint/30 bg-hint-soft text-hint"
                  : grading.feedbackCode === "SELF_ASSESSED"
                    ? "border-accent/30 bg-accent-soft text-accent"
                    : "border-danger/30 bg-danger-soft text-danger",
            )}
          >
            <span>{grading.summary}</span>
            <span className="font-mono text-xs font-semibold">
              Score: {grading.scoreAwarded} / {grading.maxScore}
            </span>
          </div>
        )}

        {/* Stage Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              disabled={!canSubmit || submitting}
              onClick={() => void handleSubmit()}
            >
              {submitting ? "Checking..." : "Submit Attempt"}
            </Button>

            {hints.length < question.hintLevels.length && (
              <Button
                type="button"
                variant="hint"
                disabled={loadingHint}
                onClick={() => void handleUnlockNextHint()}
              >
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                {loadingHint
                  ? "Loading hint..."
                  : `Hint ${hints.length + 1} of ${question.hintLevels.length}`}
              </Button>
            )}

            <Button
              type="button"
              variant="secondary"
              disabled={loadingSolution}
              onClick={() => void handleRevealSolution()}
            >
              <FlaskConical className="h-4 w-4 text-success" aria-hidden="true" />
              {loadingSolution
                ? "Loading..."
                : showSolution
                  ? "Solution Open Below"
                  : "Reveal Solution"}
            </Button>
          </div>

          <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Attempt
          </Button>
        </div>

        {/* Attribution footer note */}
        <p className="text-[11px] text-ink-subtle">
          Source: {question.sourceName ?? "Unverified"}
          {question.sourceReference ? ` · Ref: ${question.sourceReference}` : ""}
          {question.attributionNote ? ` — ${question.attributionNote}` : ""}
        </p>
      </Card>

      {/* Stage 2: Progressive Hints Panel */}
      <AnimatePresence>
        {hints.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-ink">
                <Lightbulb className="h-4 w-4 text-hint" aria-hidden="true" />
                Stage 2 · Progressive Hints ({hints.length}/
                {question.hintLevels.length})
              </h2>
              {hints.length < question.hintLevels.length && (
                <Button
                  type="button"
                  variant="hint"
                  size="sm"
                  onClick={() => void handleUnlockNextHint()}
                >
                  Unlock Hint {hints.length + 1}
                </Button>
              )}
            </div>
            <div className="space-y-2.5">
              {hints.map((hint) => (
                <motion.div
                  key={hint.level}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-hint/25 bg-hint-soft/75 p-4"
                >
                  <div className="mb-1 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-hint">
                    <span>Hint {hint.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{hint.title}</span>
                  </div>
                  <RichMathText
                    content={hint.contentMarkdown}
                    className="text-sm leading-relaxed text-ink"
                  />
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Stage 3: Animated Step-by-Step Solution Player */}
      <AnimatePresence>
        {showSolution && solution && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <h2 className="flex items-center gap-2 font-serif text-xl font-medium text-ink">
              <FlaskConical className="h-4 w-4 text-success" aria-hidden="true" />
              Stage 3 · Interactive Step-by-Step Solution
            </h2>
            <SolutionPlayer steps={solution.steps} />
          </motion.section>
        )}
      </AnimatePresence>

      {/* Optional YouTube Video Modal */}
      {question.youtubeVideoId && (
        <VideoModal
          open={videoOpen}
          onClose={() => setVideoOpen(false)}
          videoId={question.youtubeVideoId}
          startSec={question.youtubeStartSec}
          title={question.videoTitle ?? question.title}
        />
      )}

      {/* Contextual AI Tutor Drawer */}
      <AiTutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        questionId={question.id}
        examShortName={question.examShortName}
        stageContext={activeStage}
        maxHintLevelSeen={hints.length}
      />
    </div>
  );
}
