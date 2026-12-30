import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BarChart3,
  Bot,
  FileCheck2,
  ListChecks,
  PlaySquare,
} from "lucide-react";
import {
  CREATOR_PROFILE,
  EXAM_CATALOG,
  SITE_CONFIG,
} from "@/lib/site-config";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ThreeStageDemo } from "./three-stage-demo";

const PLATFORM_FEATURES = [
  {
    icon: FileCheck2,
    title: "Verified Provenance & PYQ Integrity",
    description:
      "Every authentic previous-year question tracks its exam, year, paper, original reference, and licensing note. Unverified drafts never appear as PYQs.",
  },
  {
    icon: ListChecks,
    title: "All Six Exam Question Formats",
    description:
      "Built for single-choice MCQs, JEE Advanced multi-select with partial credit, numerical answers with tolerances, assertion-reason, match-the-following, and Olympiad subjective rubrics.",
  },
  {
    icon: Atom,
    title: "Meaningful Step Animations",
    description:
      "Equations, vector diagrams, plotted curves, chemical reactions, and labelled biology visuals appear progressively with play, pause, scrub, and speed controls.",
  },
  {
    icon: Bot,
    title: "Context-Aware AI Personal Tutor",
    description:
      "Ask why a step works, test alternative assumptions, or request simpler explanations right beside the problem — calibrated to your exam level with anti-spoiler guardrails.",
  },
  {
    icon: PlaySquare,
    title: "Curated Video Explanations",
    description:
      "Optional privacy-enhanced YouTube embeds appear only when the educator explicitly attaches a verified video explanation for that specific question.",
  },
  {
    icon: BarChart3,
    title: "Focused Weakness Analytics",
    description:
      "Track chapter-wise accuracy, time spent, hint reliance, and revision bookmarks without noisy, gamified distractions.",
  },
] as const;

export function MethodologySection() {
  return (
    <section
      id="methodology"
      className="scroll-mt-20 border-b border-border/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-5 sm:px-6">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Core Philosophy
          </p>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Three stages built to grow independent problem solvers
          </h2>
          <p className="text-base leading-relaxed text-ink-muted">
            Answers are never shown upfront. Try switching stages, unlocking
            hints one level at a time, and playing the step-by-step animation
            below.
          </p>
        </div>

        <ThreeStageDemo />
      </div>
    </section>
  );
}

export function ExaminationsSection() {
  return (
    <section
      id="exams"
      className="scroll-mt-20 border-b border-border/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
              Examinations
            </p>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              Structured around the syllabi that matter
            </h2>
          </div>
          <Badge tone="outline" className="w-fit">
            Extensible taxonomy · More exams coming
          </Badge>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {EXAM_CATALOG.map((exam) => (
            <Card
              key={exam.slug}
              className="flex h-full flex-col justify-between gap-5 hover:border-border-strong"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl font-medium tracking-tight text-ink">
                    {exam.shortName}
                  </h3>
                  <Badge
                    tone={exam.category === "OLYMPIAD" ? "hint" : "neutral"}
                  >
                    {exam.category}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-ink-subtle">
                  {exam.name}
                </p>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {exam.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {exam.subjects.map((subject) => (
                    <Badge key={subject} tone="outline">
                      {subject}
                    </Badge>
                  ))}
                </div>
                <Link
                  href={`/questions?exam=${encodeURIComponent(exam.slug)}`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  Open Bank
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}

          {/* Extensible card */}
          <Card className="flex h-full flex-col justify-between gap-4 border-dashed bg-surface-subtle/40">
            <div className="space-y-2">
              <Badge tone="outline">Extensible</Badge>
              <h3 className="font-serif text-xl font-medium text-ink">
                More Olympiads &amp; Advanced Tracks
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                The database supports adding NSEP, NSEB, NSEA, IOQM, INPhO,
                INChO, and future exams directly from the Admin CMS without code
                changes.
              </p>
            </div>
            <p className="font-mono text-[11px] text-ink-subtle">
              Admin CMS importer arrives in Milestone 9
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-20 border-b border-border/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl space-y-10 px-5 sm:px-6">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Ecosystem
          </p>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Everything works together in one calm workspace
          </h2>
          <p className="text-base leading-relaxed text-ink-muted">
            Designed like a quiet study desk — pairing authentic problem sets
            with conceptual guidance, visual derivations, and genuine security.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_FEATURES.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="space-y-3 hover:border-border-strong">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/15 bg-accent-soft text-accent">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-medium tracking-tight text-ink">
                {title}
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CreatorSection() {
  return (
    <section
      id="creator"
      className="scroll-mt-20 border-b border-border/70 bg-surface-subtle/35 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <Card className="p-7 sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-12">
            {/* Creator Portrait */}
            <div className="md:col-span-4 lg:col-span-3">
              <div className="relative aspect-square w-full max-w-[230px] overflow-hidden rounded-2xl border border-border bg-surface-subtle shadow-sm">
                <Image
                  src={CREATOR_PROFILE.photoUrl}
                  alt={`${CREATOR_PROFILE.displayName} portrait`}
                  fill
                  sizes="230px"
                  className="object-cover object-top"
                />
              </div>
            </div>

            {/* Creator Story */}
            <div className="space-y-4 md:col-span-8 lg:col-span-9">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                  Meet the Creator
                </p>
                <Badge tone="hint">{CREATOR_PROFILE.experienceBadge}</Badge>
              </div>

              <div>
                <h2 className="font-serif text-3xl font-medium tracking-tight text-ink">
                  {CREATOR_PROFILE.displayName}
                </h2>
                <p className="mt-1 text-sm text-ink-subtle">
                  {CREATOR_PROFILE.roleLabel}
                </p>
              </div>

              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {CREATOR_PROFILE.shortIntro}
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                <strong className="font-medium text-ink">Vision:</strong>{" "}
                {CREATOR_PROFILE.motivation}
              </p>

              {/* Social Links — Kept cleanly as placeholders until handles are shared */}
              <div className="flex flex-wrap gap-2 pt-2">
                {CREATOR_PROFILE.socials.map((social) => (
                  <span
                    key={social.platform}
                    className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border-strong bg-canvas px-3 py-1 text-xs text-ink-subtle"
                  >
                    <span className="font-medium text-ink-muted">
                      {social.platform}:
                    </span>
                    {social.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-subtle/45 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 text-sm text-ink-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-md bg-accent font-serif text-[10px] font-semibold tracking-tight text-accent-ink"
            aria-hidden="true"
          >
            {SITE_CONFIG.monogram}
          </span>
          <span className="font-serif font-medium text-ink">
            {SITE_CONFIG.name}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-xs">By {CREATOR_PROFILE.displayName}</span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 text-xs"
        >
          <Link href="/exams" className="transition-colors hover:text-ink">
            Examinations
          </Link>
          <Link href="/questions" className="transition-colors hover:text-ink">
            Question Bank
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-ink">
            Dashboard
          </Link>
          <Link href="/admin" className="transition-colors hover:text-ink">
            Admin CMS
          </Link>
          <Link href="/login" className="transition-colors hover:text-ink">
            Sign In
          </Link>
        </nav>
      </div>
    </footer>
  );
}
