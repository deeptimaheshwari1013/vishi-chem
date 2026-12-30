"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { SolutionStepDTO, VisualPayload } from "@/lib/domain/solution-dsl";
import { MathFormula } from "@/components/math/math-formula";
import { RichMathText } from "@/components/math/rich-math-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SPEEDS = [0.5, 0.75, 1, 1.5, 2] as const;

interface SolutionPlayerProps {
  steps: SolutionStepDTO[];
}

/**
 * Unified declarative Step-Timeline Animated Solution Player.
 * Supports all 5 visual DSL types:
 *   equation_only | svg_scene | plot_2d | chem_equation | image_overlay
 * Keyboard shortcuts: Space (play/pause), ← / → (prev/next step).
 */
export function SolutionPlayer({ steps }: SolutionPlayerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);

  const currentStep = steps[stepIdx];

  useEffect(() => {
    if (!isPlaying || !currentStep) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const ms = Math.max(600, Math.round(currentStep.durationMs / speed));
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, ms);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, speed, steps.length, currentStep]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        setIsPlaying(false);
        setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
      } else if (e.key === "ArrowLeft") {
        setIsPlaying(false);
        setStepIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [steps.length]);

  if (!currentStep) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-ink-muted">
        No step-by-step solution has been authored for this problem yet.
      </div>
    );
  }

  const hasVisual = currentStep.visualPayload.type !== "equation_only";

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Badge tone={currentStep.isFinalAnswer ? "success" : "accent"}>
            Step {stepIdx + 1} of {steps.length}
          </Badge>
          {currentStep.isFinalAnswer && (
            <Badge tone="success">Final Answer</Badge>
          )}
        </div>

        <Badge tone={currentStep.sourceKind === "VERIFIED_AUTHOR" ? "outline" : "hint"}>
          {currentStep.sourceKind === "VERIFIED_AUTHOR" ? (
            <>
              <ShieldCheck className="h-3 w-3 text-success" aria-hidden="true" />
              Verified Solution
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              AI-Assisted (Verified)
            </>
          )}
        </Badge>
      </div>

      {/* Animated Step Body */}
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={stepIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className={cn(
              "grid gap-6",
              hasVisual && "lg:grid-cols-5",
            )}
          >
            <div className={cn("space-y-4", hasVisual && "lg:col-span-3")}>
              <h3 className="font-serif text-xl font-medium tracking-tight text-ink">
                {currentStep.title}
              </h3>

              <RichMathText
                content={currentStep.narrationMarkdown}
                className="text-sm leading-relaxed text-ink-muted sm:text-[15px]"
              />

              {currentStep.equationLatex && (
                <motion.div
                  initial={{ scale: 0.98, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "rounded-2xl border p-4",
                    currentStep.isFinalAnswer
                      ? "border-success/35 bg-success-soft/75"
                      : "border-border bg-surface-subtle/75",
                  )}
                >
                  <MathFormula
                    displayMode
                    latex={currentStep.equationLatex}
                  />
                </motion.div>
              )}

              {currentStep.transitionNote && (
                <p className="rounded-xl border border-accent/15 bg-accent-soft/45 px-3.5 py-2 text-xs italic text-ink-muted">
                  → {currentStep.transitionNote}
                </p>
              )}
            </div>

            {hasVisual && (
              <div className="lg:col-span-2">
                <VisualRenderer payload={currentStep.visualPayload} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Interactive Timeline Controls */}
      <div className="flex flex-col gap-3 border-t border-border bg-surface-subtle/35 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Previous step"
            disabled={stepIdx === 0}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.max(0, prev - 1));
            }}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => {
              if (stepIdx >= steps.length - 1) {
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
            ) : stepIdx >= steps.length - 1 ? (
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
            aria-label="Next step"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
            }}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Step Scrubber */}
        <div className="flex items-center gap-1.5" role="group" aria-label="Solution steps">
          {steps.map((s, idx) => (
            <button
              key={s.stepOrder}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
              aria-label={`Step ${idx + 1}: ${s.title}`}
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

        {/* Speed Selector */}
        <div className="flex items-center gap-1 rounded-xl border border-border bg-surface p-1">
          {SPEEDS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSpeed(opt)}
              className={cn(
                "cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] transition-colors",
                speed === opt
                  ? "bg-accent-soft font-medium text-accent"
                  : "text-ink-subtle hover:text-ink",
              )}
            >
              {opt}×
            </button>
          ))}
        </div>
      </div>

      {/* Full step overview rail */}
      <div className="flex gap-2 overflow-x-auto border-t border-border px-5 py-3">
        {steps.map((s, idx) => (
          <button
            key={s.stepOrder}
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx(idx);
            }}
            className={cn(
              "shrink-0 cursor-pointer rounded-lg border px-2.5 py-1 text-left text-xs transition-colors",
              idx === stepIdx
                ? "border-accent/35 bg-accent-soft font-medium text-accent"
                : "border-transparent bg-surface-subtle/60 text-ink-muted hover:text-ink",
            )}
          >
            {idx + 1}. {s.title}
          </button>
        ))}
      </div>
    </div>
  );
}

function VisualRenderer({ payload }: { payload: VisualPayload }) {
  if (payload.type === "svg_scene") {
    const [vx, vy, vw, vh] = payload.viewBox;
    const active = new Set(payload.activeLayers);
    return (
      <figure className="flex h-full flex-col justify-between rounded-2xl border border-border bg-canvas p-4">
        <svg
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          className="h-auto w-full text-ink"
          role="img"
          aria-label={payload.caption ?? "Animated solution diagram"}
        >
          <defs>
            <marker
              id="dsl-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 7 3, 0 6" fill="currentColor" />
            </marker>
          </defs>
          {payload.primitives.map((p, idx) => {
            if (!active.has(p.layer)) return null;
            if (p.shape === "line") {
              return (
                <motion.line
                  key={idx}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.45 }}
                  x1={p.x1}
                  y1={p.y1}
                  x2={p.x2}
                  y2={p.y2}
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                  strokeDasharray={p.dashed ? "4 4" : undefined}
                  markerEnd={p.markerEnd === "arrow" ? "url(#dsl-arrow)" : undefined}
                />
              );
            }
            if (p.shape === "rect") {
              return (
                <motion.rect
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  x={p.x}
                  y={p.y}
                  width={p.width}
                  height={p.height}
                  rx={p.rx}
                  fill={p.fill}
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                />
              );
            }
            if (p.shape === "circle") {
              return (
                <motion.circle
                  key={idx}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  cx={p.cx}
                  cy={p.cy}
                  r={p.r}
                  fill={p.fill}
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                />
              );
            }
            if (p.shape === "path") {
              return (
                <motion.path
                  key={idx}
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55 }}
                  d={p.d}
                  fill={p.fill}
                  stroke={p.stroke}
                  strokeWidth={p.strokeWidth}
                  strokeLinecap="round"
                />
              );
            }
            return (
              <motion.text
                key={idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                x={p.x}
                y={p.y}
                textAnchor={p.anchor}
                fill={p.color ?? "currentColor"}
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                {p.text}
              </motion.text>
            );
          })}
        </svg>
        {payload.caption && (
          <figcaption className="mt-2 text-center font-mono text-[11px] text-ink-subtle">
            {payload.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (payload.type === "plot_2d") {
    const [xMin, xMax] = payload.xDomain;
    const [yMin, yMax] = payload.yDomain;
    const pad = 28;
    const w = 260;
    const h = 175;
    const mapX = (x: number) => pad + ((x - xMin) / (xMax - xMin || 1)) * (w - pad * 2);
    const mapY = (y: number) => h - pad - ((y - yMin) / (yMax - yMin || 1)) * (h - pad * 2);

    return (
      <figure className="flex h-full flex-col justify-between rounded-2xl border border-border bg-canvas p-4">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full text-ink" role="img" aria-label="Coordinate plot">
          {/* Axes */}
          <line x1={pad} y1={h - pad} x2={w - pad + 8} y2={h - pad} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <line x1={pad} y1={h - pad} x2={pad} y2={pad - 8} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <text x={w - pad + 4} y={h - pad + 14} fontSize="9" fill="currentColor" opacity="0.65" textAnchor="end" fontFamily="var(--font-mono)">
            {payload.xLabel}
          </text>
          <text x={pad + 4} y={pad - 2} fontSize="9" fill="currentColor" opacity="0.65" fontFamily="var(--font-mono)">
            {payload.yLabel}
          </text>

          {payload.series.map((s) => {
            const d = s.points
              .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${mapX(x)} ${mapY(y)}`)
              .join(" ");
            return (
              <motion.path
                key={s.id}
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth="2.4"
                strokeDasharray={s.dashed ? "5 4" : undefined}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: "easeOut" }}
              />
            );
          })}

          {payload.markers?.map((m, i) => (
            <g key={i}>
              <circle cx={mapX(m.x)} cy={mapY(m.y)} r="3.5" fill="var(--success)" />
              <text x={mapX(m.x) + 6} y={mapY(m.y) - 6} fontSize="9" fill="var(--success)" fontFamily="var(--font-mono)">
                {m.label}
              </text>
            </g>
          ))}
        </svg>
        <div className="mt-2 flex flex-wrap justify-center gap-3 font-mono text-[10px] text-ink-subtle">
          {payload.series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </figure>
    );
  }

  if (payload.type === "chem_equation") {
    return (
      <div className="flex h-full flex-col justify-center space-y-3 rounded-2xl border border-accent/20 bg-accent-soft/45 p-4">
        <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
          Reaction &amp; Mechanism
        </span>
        <div className="rounded-xl border border-border bg-surface p-3">
          <MathFormula displayMode latex={payload.equationMhchem} />
        </div>
        {payload.conditions && (
          <p className="text-xs font-medium text-ink">{payload.conditions}</p>
        )}
        {payload.mechanismNotes && payload.mechanismNotes.length > 0 && (
          <ul className="space-y-1 text-xs text-ink-muted">
            {payload.mechanismNotes.map((note, idx) => (
              <li key={idx}>• {note}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (payload.type === "image_overlay") {
    return (
      <div className="relative flex h-full flex-col justify-center rounded-2xl border border-border bg-canvas p-4">
        <p className="text-xs text-ink-muted">{payload.altText}</p>
        <ul className="mt-2 space-y-1.5 text-xs">
          {payload.callouts.map((c) => (
            <li
              key={c.id}
              className="rounded-lg border border-border bg-surface px-2.5 py-1.5"
            >
              <strong className="text-ink">{c.label}</strong>
              {c.detail && <span className="text-ink-muted"> — {c.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return null;
}
