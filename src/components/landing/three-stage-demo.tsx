"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { MathFormula } from "@/components/math/math-formula";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Stage = 1 | 2 | 3;

const DEMO_HINTS = [
  {
    level: 1,
    kind: "Concept",
    text: "After 75% decomposes, only 25% (one-fourth) of the original reactant remains.",
  },
  {
    level: 2,
    kind: "Principle",
    text: "For a first-order reaction, half-life is constant and independent of the starting concentration.",
  },
  {
    level: 3,
    kind: "Approach",
    text: "Express 1/4 as (1/2)^n to count the number of half-lives, then multiply n by 20 minutes.",
  },
] as const;

const DEMO_STEPS = [
  {
    title: "Find the remaining fraction of reactant",
    narration:
      "When 75% of reactant A decomposes, 25% remains unreacted.",
    equation: "\\frac{[A]_t}{[A]_0} = \\frac{100 - 75}{100} = \\frac{1}{4}",
    transition: "Rewrite 1/4 as a power of 1/2.",
    remainingBar: 25,
  },
  {
    title: "Count the number of half-lives",
    narration:
      "Each half-life cuts the remaining concentration in half (100% → 50% → 25%).",
    equation: "\\left(\\frac{1}{2}\\right)^n = \\frac{1}{4} \\implies n = 2\\text{ half-lives}",
    transition: "Because the reaction is first-order, every half-life takes exactly 20 min.",
    remainingBar: 25,
  },
  {
    title: "Multiply by the half-life",
    narration:
      "Two consecutive half-lives give the total time required for 75% completion.",
    equation: "t_{75\\%} = 2 \\times t_{1/2} = 2 \\times 20 = 40\\text{ min}",
    remainingBar: 25,
    isFinal: true,
  },
] as const;

const SPEED_OPTIONS = [0.75, 1, 1.5] as const;

export function ThreeStageDemo() {
  const [stage, setStage] = useState<Stage>(1);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [submittedChoice, setSubmittedChoice] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<number>(0);

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);

  const currentStep = DEMO_STEPS[stepIdx] ?? DEMO_STEPS[0]!;

  useEffect(() => {
    if (stage !== 3 || !isPlaying) return;
    if (stepIdx >= DEMO_STEPS.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, DEMO_STEPS.length - 1));
    }, Math.round(2800 / speed));
    return () => window.clearTimeout(timer);
  }, [stage, isPlaying, stepIdx, speed]);

  const choices = [
    { id: "A", label: "A", latex: "30\\text{ min}" },
    { id: "B", label: "B", latex: "40\\text{ min}" },
    { id: "C", label: "C", latex: "60\\text{ min}" },
    { id: "D", label: "D", latex: "80\\text{ min}" },
  ];

  const isCorrect = submittedChoice === "B";

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_18px_50px_-30px_rgba(24,24,24,0.18)]">
      {/* Stage Tabs */}
      <div className="flex flex-col gap-3 border-b border-border bg-surface-subtle/65 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div role="tablist" aria-label="Three-stage Chemistry learning method" className="flex flex-wrap items-center gap-2">
          <StageTab
            active={stage === 1}
            tone="accent"
            icon={<BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
            label="1. Attempt"
            onClick={() => {
              setIsPlaying(false);
              setStage(1);
            }}
          />
          <StageTab
            active={stage === 2}
            tone="hint"
            icon={<Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />}
            label={`2. Hints${revealedHints > 0 ? ` (${revealedHints}/${DEMO_HINTS.length})` : ""}`}
            onClick={() => {
              setIsPlaying(false);
              if (revealedHints === 0) setRevealedHints(1);
              setStage(2);
            }}
          />
          <StageTab
            active={stage === 3}
            tone="success"
            icon={<FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />}
            label="3. Solution"
            onClick={() => setStage(3)}
          />
        </div>

        <Badge tone="outline" className="w-fit text-[11px]">
          Physical Chemistry Demo · Not a PYQ
        </Badge>
      </div>

      <div className="p-5 sm:p-7">
        <AnimatePresence mode="wait">
          {stage === 1 && (
            <motion.div
              key="s1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-6"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                  <span className="font-mono uppercase tracking-wider">
                    Physical Chemistry · Chemical Kinetics
                  </span>
                  <span aria-hidden="true">•</span>
                  <span>Level 2 · JEE Main</span>
                </div>
                <p className="text-base leading-relaxed text-ink sm:text-[17px]">
                  A first-order decomposition{" "}
                  <MathFormula latex="\ce{A(g) -> B(g) + C(g)}" /> has a half-life
                  of <MathFormula latex="t_{1/2} = 20\text{ min}" />. How long
                  will it take for <MathFormula latex="75\%" /> of{" "}
                  <MathFormula latex="\ce{A}" /> to decompose?
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {choices.map((c) => {
                  const selected = selectedChoice === c.id;
                  const showCorrect = submittedChoice && c.id === "B";
                  const showWrong = submittedChoice === c.id && c.id !== "B";
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedChoice(c.id);
                        setSubmittedChoice(null);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all",
                        showCorrect
                          ? "border-success bg-success-soft text-success"
                          : showWrong
                            ? "border-danger bg-danger-soft text-danger"
                            : selected
                              ? "border-accent bg-accent-soft text-ink"
                              : "border-border bg-canvas/50 text-ink hover:border-border-strong",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-medium",
                          showCorrect
                            ? "bg-success text-white"
                            : showWrong
                              ? "bg-danger text-white"
                              : selected
                                ? "bg-accent text-accent-ink"
                                : "border border-border bg-surface text-ink-muted",
                        )}
                      >
                        {c.label}
                      </span>
                      <MathFormula latex={c.latex} />
                    </button>
                  );
                })}
              </div>

              {submittedChoice && (
                <div
                  role="status"
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-sm",
                    isCorrect
                      ? "border-success/25 bg-success-soft text-success"
                      : "border-danger/25 bg-danger-soft text-danger",
                  )}
                >
                  {isCorrect
                    ? "Correct! 75% decomposition leaves 25% = (1/2)², so it takes exactly two half-lives (40 min)."
                    : "Not quite — open Stage 2 for a progressive hint without revealing the answer."}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    disabled={!selectedChoice}
                    onClick={() => setSubmittedChoice(selectedChoice)}
                  >
                    Check Attempt
                  </Button>
                  <Button
                    type="button"
                    variant="hint"
                    onClick={() => {
                      setStage(2);
                      setRevealedHints((p) => Math.min(p + 1, DEMO_HINTS.length));
                    }}
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    Need a Hint?
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setStage(3)}>
                    View Solution
                  </Button>
                </div>
                {(selectedChoice || submittedChoice) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedChoice(null);
                      setSubmittedChoice(null);
                      setRevealedHints(0);
                      setStepIdx(0);
                      setIsPlaying(false);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-5"
            >
              <div className="space-y-1">
                <h3 className="font-serif text-xl font-medium">Progressive Hints</h3>
                <p className="text-sm text-ink-muted">
                  Each hint nudges your chemical reasoning forward without spoiling the answer.
                </p>
              </div>
              <div className="space-y-3">
                {DEMO_HINTS.slice(0, revealedHints).map((h) => (
                  <div
                    key={h.level}
                    className="rounded-2xl border border-hint/20 bg-hint-soft/75 p-4"
                  >
                    <div className="mb-1 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-hint">
                      <span>Hint {h.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{h.kind}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-ink">{h.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {revealedHints < DEMO_HINTS.length && (
                  <Button
                    type="button"
                    variant="hint"
                    onClick={() => setRevealedHints((p) => Math.min(p + 1, DEMO_HINTS.length))}
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    Reveal Hint {revealedHints + 1}
                  </Button>
                )}
                <Button type="button" variant="secondary" onClick={() => setStage(1)}>
                  Back to Attempt
                </Button>
                <Button type="button" variant="ghost" onClick={() => setStage(3)}>
                  Reveal Animated Solution
                </Button>
              </div>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div
              key="s3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-5"
            >
              <div className="grid gap-6 lg:grid-cols-5">
                <div className="space-y-3 lg:col-span-3">
                  <div className="flex items-center gap-2">
                    <Badge tone={"isFinal" in currentStep && currentStep.isFinal ? "success" : "accent"}>
                      Step {stepIdx + 1} of {DEMO_STEPS.length}
                    </Badge>
                    {"isFinal" in currentStep && currentStep.isFinal && (
                      <Badge tone="success">Final Answer</Badge>
                    )}
                  </div>
                  <h3 className="font-serif text-xl font-medium">{currentStep.title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{currentStep.narration}</p>
                  <div
                    className={cn(
                      "rounded-2xl border p-4",
                      "isFinal" in currentStep && currentStep.isFinal
                        ? "border-success/30 bg-success-soft/75"
                        : "border-border bg-surface-subtle/70",
                    )}
                  >
                    <MathFormula displayMode latex={currentStep.equation} />
                  </div>
                  {"transition" in currentStep && currentStep.transition && (
                    <p className="text-xs italic text-ink-subtle">{currentStep.transition}</p>
                  )}
                </div>

                {/* Animated First-Order Decay Bars */}
                <div className="flex flex-col justify-center rounded-2xl border border-border bg-canvas p-5 lg:col-span-2">
                  <p className="mb-3 text-center font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                    First-Order Concentration Decay
                  </p>
                  <div className="flex h-32 items-end justify-around gap-3 px-2">
                    {[
                      { label: "0 min", pct: 100, show: stepIdx >= 0, color: "var(--accent)" },
                      { label: "20 min", pct: 50, show: stepIdx >= 1, color: "var(--hint)" },
                      { label: "40 min", pct: 25, show: stepIdx >= 2, color: "var(--success)" },
                    ].map((bar) => (
                      <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                        <span className="font-mono text-[10px] text-ink-subtle">
                          {bar.show ? `${bar.pct}%` : "—"}
                        </span>
                        <motion.div
                          className="w-full rounded-t-lg"
                          style={{ backgroundColor: bar.color }}
                          initial={{ height: "0%" }}
                          animate={{ height: bar.show ? `${bar.pct * 0.78}%` : "4%" }}
                          transition={{ duration: 0.45, ease: "easeOut" }}
                        />
                        <span className="font-mono text-[10px] text-ink-muted">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={stepIdx === 0}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((p) => Math.max(0, p - 1));
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      if (stepIdx >= DEMO_STEPS.length - 1) {
                        setStepIdx(0);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying((p) => !p);
                      }
                    }}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </>
                    ) : stepIdx >= DEMO_STEPS.length - 1 ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Replay
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Play
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={stepIdx === DEMO_STEPS.length - 1}
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((p) => Math.min(DEMO_STEPS.length - 1, p + 1));
                    }}
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                <div className="flex items-center gap-1.5">
                  {DEMO_STEPS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-all",
                        idx === stepIdx ? "w-7 bg-accent" : idx < stepIdx ? "w-2.5 bg-accent/45" : "w-2.5 bg-border-strong",
                      )}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-subtle p-1">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpeed(opt)}
                      className={cn(
                        "cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px]",
                        speed === opt ? "bg-surface text-ink shadow-xs" : "text-ink-subtle hover:text-ink",
                      )}
                    >
                      {opt}×
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StageTab({
  active,
  tone,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  tone: "accent" | "hint" | "success";
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  const activeStyle =
    tone === "hint"
      ? "bg-hint-soft text-hint border-hint/25"
      : tone === "success"
        ? "bg-success-soft text-success border-success/25"
        : "bg-accent-soft text-accent border-accent/25";

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
        active ? activeStyle : "border-transparent bg-transparent text-ink-muted hover:bg-surface hover:text-ink",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
