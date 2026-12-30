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

interface DemoHint {
  level: number;
  kind: string;
  text: string;
}

interface DemoStep {
  title: string;
  narration: string;
  equation: string;
  transition?: string;
  activeLayers: string[];
  isFinal?: boolean;
}

const DEMO_HINTS: readonly DemoHint[] = [
  {
    level: 1,
    kind: "Concept",
    text: "Check whether any non-conservative force (like friction or air drag) does work along the smooth curve.",
  },
  {
    level: 2,
    kind: "Principle",
    text: "Normal reaction is always perpendicular to velocity, so it performs zero work. Compare total mechanical energy at the top and bottom.",
  },
  {
    level: 3,
    kind: "Approach",
    text: "Set total mechanical energy at the top equal to total energy at the bottom, using the lowest point as zero potential energy, then solve for v.",
  },
] as const;

const DEMO_STEPS: readonly DemoStep[] = [
  {
    title: "Choose a reference level & identify forces",
    narration:
      "Take the lowest horizontal level as zero gravitational potential energy (y = 0). The normal force N stays perpendicular to displacement, so only gravity does work.",
    equation: "W_{N} = \\int \\vec{N}\\cdot d\\vec{s} = 0",
    transition: "Therefore, total mechanical energy E = K + U stays constant.",
    activeLayers: ["track", "block-top", "height-guide"],
  },
  {
    title: "Apply conservation of mechanical energy",
    narration:
      "The block starts from rest (v₀ = 0) at height h and reaches the bottom with speed v.",
    equation: "mgh + 0 = 0 + \\frac{1}{2}mv^2",
    transition: "Notice the mass m cancels from both sides.",
    activeLayers: ["track", "block-top", "height-guide", "energy-bars-1"],
  },
  {
    title: "Substitute height and compute speed",
    narration:
      "Rearranging for v gives the classic path-independent result for a frictionless ramp.",
    equation: "v = \\sqrt{2gh} = \\sqrt{2(10)(0.8)} = \\sqrt{16} = 4\\text{ m/s}",
    activeLayers: [
      "track",
      "block-bottom",
      "velocity-arrow",
      "energy-bars-2",
    ],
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
    const ms = Math.round(2800 / speed);
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, DEMO_STEPS.length - 1));
    }, ms);
    return () => window.clearTimeout(timer);
  }, [stage, isPlaying, stepIdx, speed]);

  const handleStageChange = (next: Stage) => {
    setStage(next);
    if (next !== 3) setIsPlaying(false);
  };

  const handleRevealNextHint = () => {
    setStage(2);
    setRevealedHints((prev) => Math.min(prev + 1, DEMO_HINTS.length));
  };

  const handleReset = () => {
    setSelectedChoice(null);
    setSubmittedChoice(null);
    setRevealedHints(0);
    setStepIdx(0);
    setIsPlaying(false);
    setStage(1);
  };

  const choices = [
    { id: "A", label: "A", latex: "2\\text{ m/s}" },
    { id: "B", label: "B", latex: "4\\text{ m/s}" },
    { id: "C", label: "C", latex: "4\\sqrt{2}\\text{ m/s}" },
    { id: "D", label: "D", latex: "8\\text{ m/s}" },
  ];

  const isCorrect = submittedChoice === "B";

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_18px_50px_-30px_rgba(24,24,24,0.18)]">
      {/* Top Stage Tabs */}
      <div className="flex flex-col gap-3 border-b border-border bg-surface-subtle/65 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div
          role="tablist"
          aria-label="Three-stage learning method preview"
          className="flex flex-wrap items-center gap-2"
        >
          <StageTab
            active={stage === 1}
            tone="accent"
            icon={<BookOpen className="h-3.5 w-3.5" aria-hidden="true" />}
            label="1. Attempt"
            onClick={() => handleStageChange(1)}
          />
          <StageTab
            active={stage === 2}
            tone="hint"
            icon={<Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />}
            label={`2. Hints${revealedHints > 0 ? ` (${revealedHints}/${DEMO_HINTS.length})` : ""}`}
            onClick={() => {
              if (revealedHints === 0) setRevealedHints(1);
              handleStageChange(2);
            }}
          />
          <StageTab
            active={stage === 3}
            tone="success"
            icon={<FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />}
            label="3. Solution"
            onClick={() => handleStageChange(3)}
          />
        </div>

        <Badge tone="outline" className="w-fit text-[11px]">
          Illustrative Concept Demo · Not a PYQ
        </Badge>
      </div>

      {/* Stage Body */}
      <div className="p-5 sm:p-7">
        <AnimatePresence mode="wait">
          {stage === 1 && (
            <motion.div
              key="stage-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                  <span className="font-mono uppercase tracking-wider">
                    Physics · Mechanics
                  </span>
                  <span aria-hidden="true">•</span>
                  <span>Conservation of Energy</span>
                </div>
                <p className="text-base leading-relaxed text-ink sm:text-[17px]">
                  A small block of mass <MathFormula latex="m" /> is released
                  from rest at the top of a smooth, curved track of vertical
                  height <MathFormula latex="h = 0.8\text{ m}" />. Taking{" "}
                  <MathFormula latex="g = 10\text{ m/s}^2" />, what is its speed
                  when it reaches the bottom?
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {choices.map((choice) => {
                  const selected = selectedChoice === choice.id;
                  const showCorrect = submittedChoice && choice.id === "B";
                  const showWrong =
                    submittedChoice === choice.id && choice.id !== "B";

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => {
                        setSelectedChoice(choice.id);
                        setSubmittedChoice(null);
                      }}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        showCorrect
                          ? "border-success bg-success-soft text-success"
                          : showWrong
                            ? "border-danger bg-danger-soft text-danger"
                            : selected
                              ? "border-accent bg-accent-soft text-ink"
                              : "border-border bg-canvas/50 text-ink hover:border-border-strong hover:bg-surface-subtle/60",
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
                                : "bg-surface text-ink-muted border border-border",
                        )}
                      >
                        {choice.label}
                      </span>
                      <MathFormula latex={choice.latex} />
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
                    ? "Correct! Mechanical energy stays conserved along the frictionless track. Try Stage 3 to inspect the animated derivation."
                    : "Not quite — avoid jumping straight to the answer. Open Stage 2 for a gentle hint first."}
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
                    onClick={handleRevealNextHint}
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    Need a Hint?
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleStageChange(3)}
                  >
                    View Solution
                  </Button>
                </div>
                {(selectedChoice || submittedChoice) && (
                  <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="stage-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="space-y-1">
                <h3 className="font-serif text-xl font-medium text-ink">
                  Progressive Hints
                </h3>
                <p className="text-sm text-ink-muted">
                  Each hint nudges you one step further without spoiling the
                  final numerical answer.
                </p>
              </div>

              <div className="space-y-3">
                {DEMO_HINTS.slice(0, revealedHints).map((hint) => (
                  <motion.div
                    key={hint.level}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-hint/20 bg-hint-soft/75 p-4"
                  >
                    <div className="mb-1 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-hint">
                      <span>Hint {hint.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{hint.kind}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-ink">{hint.text}</p>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {revealedHints < DEMO_HINTS.length && (
                  <Button
                    type="button"
                    variant="hint"
                    onClick={handleRevealNextHint}
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                    Reveal Hint {revealedHints + 1}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleStageChange(1)}
                >
                  Back to Attempt
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleStageChange(3)}
                >
                  Reveal Animated Solution
                </Button>
              </div>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div
              key="stage-3"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              <div className="grid gap-6 lg:grid-cols-5">
                {/* Step Narrative & Equation */}
                <div className="flex flex-col justify-between space-y-4 lg:col-span-3">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={currentStep.isFinal ? "success" : "accent"}>
                        Step {stepIdx + 1} of {DEMO_STEPS.length}
                      </Badge>
                      {currentStep.isFinal && (
                        <Badge tone="success">Final Answer</Badge>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-medium text-ink">
                      {currentStep.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {currentStep.narration}
                    </p>
                    <div
                      className={cn(
                        "rounded-2xl border p-4 transition-colors",
                        currentStep.isFinal
                          ? "border-success/30 bg-success-soft/75"
                          : "border-border bg-surface-subtle/70",
                      )}
                    >
                      <MathFormula displayMode latex={currentStep.equation} />
                    </div>
                    {currentStep.transition && (
                      <p className="text-xs italic text-ink-subtle">
                        {currentStep.transition}
                      </p>
                    )}
                  </div>
                </div>

                {/* Synchronized Declarative SVG Diagram */}
                <div className="flex flex-col justify-between rounded-2xl border border-border bg-canvas p-4 lg:col-span-2">
                  <TrackEnergySvg activeLayers={currentStep.activeLayers} />
                  <p className="mt-2 text-center font-mono text-[11px] text-ink-subtle">
                    Synchronized diagram layer preview
                  </p>
                </div>
              </div>

              {/* Scrubber & Controls */}
              <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={stepIdx === 0}
                    aria-label="Previous step"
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
                        setIsPlaying((prev) => !prev);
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
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIdx((prev) =>
                        Math.min(DEMO_STEPS.length - 1, prev + 1),
                      );
                    }}
                    disabled={stepIdx === DEMO_STEPS.length - 1}
                    aria-label="Next step"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>

                {/* Step Dots */}
                <div className="flex items-center gap-1.5">
                  {DEMO_STEPS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setStepIdx(idx);
                      }}
                      aria-label={`Jump to step ${idx + 1}`}
                      className={cn(
                        "h-2 cursor-pointer rounded-full transition-all",
                        idx === stepIdx
                          ? "w-7 bg-accent"
                          : idx < stepIdx
                            ? "w-2.5 bg-accent/45"
                            : "w-2.5 bg-border-strong",
                      )}
                    />
                  ))}
                </div>

                {/* Speed Control */}
                <div className="flex items-center gap-1 rounded-xl border border-border bg-surface-subtle p-1">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpeed(opt)}
                      className={cn(
                        "cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] transition-colors",
                        speed === opt
                          ? "bg-surface text-ink shadow-xs"
                          : "text-ink-subtle hover:text-ink",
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
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        active
          ? activeStyle
          : "border-transparent bg-transparent text-ink-muted hover:bg-surface hover:text-ink",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function TrackEnergySvg({ activeLayers }: { activeLayers: string[] }) {
  const has = (layer: string) => activeLayers.includes(layer);

  return (
    <svg
      viewBox="0 0 260 155"
      role="img"
      aria-label="Smooth curved track illustrating conservation of mechanical energy"
      className="h-auto w-full text-ink"
    >
      {/* Reference floor */}
      <line
        x1="20"
        y1="125"
        x2="185"
        y2="125"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeDasharray="4 4"
      />
      <text
        x="22"
        y="140"
        fontSize="9"
        fill="currentColor"
        opacity="0.55"
        fontFamily="var(--font-mono)"
      >
        y = 0 (ref)
      </text>

      {/* Curved smooth track */}
      <motion.path
        d="M 38 38 C 52 98, 92 125, 170 125"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0.4, opacity: 0.4 }}
        animate={{ pathLength: has("track") ? 1 : 0.4, opacity: has("track") ? 1 : 0.25 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />

      {/* Height guide */}
      {has("height-guide") && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
        >
          <line
            x1="26"
            y1="38"
            x2="26"
            y2="125"
            stroke="var(--hint)"
            strokeWidth="1.5"
          />
          <line x1="22" y1="38" x2="36" y2="38" stroke="var(--hint)" strokeWidth="1.2" />
          <line x1="22" y1="125" x2="30" y2="125" stroke="var(--hint)" strokeWidth="1.2" />
          <text
            x="10"
            y="84"
            fontSize="10"
            fill="var(--hint)"
            fontFamily="var(--font-mono)"
          >
            h
          </text>
        </motion.g>
      )}

      {/* Block at top */}
      {has("block-top") && (
        <motion.g
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <rect
            x="33"
            y="24"
            width="16"
            height="16"
            rx="3"
            fill="var(--accent)"
          />
          <text
            x="55"
            y="35"
            fontSize="9"
            fill="currentColor"
            fontFamily="var(--font-mono)"
          >
            v₀ = 0
          </text>
        </motion.g>
      )}

      {/* Block at bottom + velocity vector */}
      {has("block-bottom") && (
        <motion.g
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <rect
            x="128"
            y="108"
            width="16"
            height="16"
            rx="3"
            fill="var(--success)"
          />
        </motion.g>
      )}

      {has("velocity-arrow") && (
        <motion.g
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <line
            x1="146"
            y1="116"
            x2="178"
            y2="116"
            stroke="var(--success)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <polygon points="178,116 171,112 171,120" fill="var(--success)" />
          <text
            x="148"
            y="106"
            fontSize="9"
            fill="var(--success)"
            fontFamily="var(--font-mono)"
          >
            v = 4 m/s
          </text>
        </motion.g>
      )}

      {/* Energy bar chart */}
      <g transform="translate(200, 32)">
        <text
          x="0"
          y="-6"
          fontSize="8.5"
          fill="currentColor"
          opacity="0.6"
          fontFamily="var(--font-mono)"
        >
          ENERGY
        </text>
        <rect x="0" y="0" width="18" height="92" rx="4" fill="currentColor" fillOpacity="0.08" />
        <rect x="26" y="0" width="18" height="92" rx="4" fill="currentColor" fillOpacity="0.08" />

        {/* Potential energy bar U */}
        <motion.rect
          x="0"
          rx="4"
          width="18"
          fill="var(--hint)"
          initial={{ y: 92, height: 0 }}
          animate={
            has("energy-bars-1")
              ? { y: 4, height: 88 }
              : { y: 92, height: 0 }
          }
          transition={{ duration: 0.45 }}
        />

        {/* Kinetic energy bar K */}
        <motion.rect
          x="26"
          rx="4"
          width="18"
          fill="var(--success)"
          initial={{ y: 92, height: 0 }}
          animate={
            has("energy-bars-2")
              ? { y: 4, height: 88 }
              : { y: 92, height: 0 }
          }
          transition={{ duration: 0.45 }}
        />

        <text x="5" y="106" fontSize="9" fill="currentColor" fontFamily="var(--font-mono)">
          U
        </text>
        <text x="31" y="106" fontSize="9" fill="currentColor" fontFamily="var(--font-mono)">
          K
        </text>
      </g>
    </svg>
  );
}
