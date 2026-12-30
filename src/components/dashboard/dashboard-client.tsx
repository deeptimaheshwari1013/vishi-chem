"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Target,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils";

interface AttemptSummary {
  questionId: string;
  publicCode: string;
  title: string | null;
  examShortName: string;
  subjectName: string;
  chapterName?: string;
  isCorrect: boolean | null;
  timeSpentSec: number;
  createdAt?: string;
  attemptedAt?: string;
}

interface BookmarkSummary {
  questionId: string;
  publicCode: string;
  title: string | null;
  examShortName: string;
  subjectName: string;
}

interface OverviewData {
  mode: "database" | "guest";
  authenticated: boolean;
  userName?: string;
  totalAttempted: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPct: number;
  totalTimeSec: number;
  subjectStats: { subject: string; attempted: number; correct: number }[];
  chapterStats: {
    chapter: string;
    subject: string;
    attempted: number;
    correct: number;
    timeSec: number;
  }[];
  recentAttempts: AttemptSummary[];
  bookmarks: BookmarkSummary[];
}

export function DashboardClient({ variant }: { variant: "overview" | "analytics" }) {
  const [data, setData] = useState<OverviewData | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const res = await fetch("/api/dashboard/overview").catch(() => null);
      if (res && res.ok) {
        const json = (await res.json()) as {
          mode: "database" | "guest";
          authenticated: boolean;
          user?: { name: string };
          summary?: {
            totalAttempted: number;
            correctCount: number;
            incorrectCount: number;
            accuracyPct: number;
            totalTimeSec: number;
          };
          subjectStats?: OverviewData["subjectStats"];
          chapterStats?: OverviewData["chapterStats"];
          recentAttempts?: AttemptSummary[];
          bookmarks?: BookmarkSummary[];
        };

        if (json.mode === "database" && json.authenticated && json.summary) {
          if (active) {
            setData({
              mode: "database",
              authenticated: true,
              userName: json.user?.name,
              ...json.summary,
              subjectStats: json.subjectStats ?? [],
              chapterStats: json.chapterStats ?? [],
              recentAttempts: json.recentAttempts ?? [],
              bookmarks: json.bookmarks ?? [],
            });
          }
          return;
        }
      }

      // Guest / local browser progress fallback (clearly labelled!)
      const localAttempts = JSON.parse(
        window.localStorage.getItem("vishwanath-chemistry-local-attempts") ?? "[]",
      ) as AttemptSummary[];
      const localBookmarks = JSON.parse(
        window.localStorage.getItem("vishwanath-chemistry-local-bookmarks") ?? "[]",
      ) as BookmarkSummary[];

      const totalAttempted = localAttempts.length;
      const correctCount = localAttempts.filter((a) => a.isCorrect === true).length;
      const incorrectCount = localAttempts.filter((a) => a.isCorrect === false).length;
      const totalTimeSec = localAttempts.reduce((sum, a) => sum + (a.timeSpentSec || 0), 0);

      const subMap = new Map<string, { subject: string; attempted: number; correct: number }>();
      const chMap = new Map<
        string,
        { chapter: string; subject: string; attempted: number; correct: number; timeSec: number }
      >();

      for (const att of localAttempts) {
        const sub = subMap.get(att.subjectName) ?? {
          subject: att.subjectName,
          attempted: 0,
          correct: 0,
        };
        sub.attempted += 1;
        if (att.isCorrect === true) sub.correct += 1;
        subMap.set(att.subjectName, sub);

        const chName = att.chapterName ?? "General";
        const chKey = `${att.subjectName}:${chName}`;
        const ch = chMap.get(chKey) ?? {
          chapter: chName,
          subject: att.subjectName,
          attempted: 0,
          correct: 0,
          timeSec: 0,
        };
        ch.attempted += 1;
        if (att.isCorrect === true) ch.correct += 1;
        ch.timeSec += att.timeSpentSec || 0;
        chMap.set(chKey, ch);
      }

      if (active) {
        setData({
          mode: "guest",
          authenticated: false,
          totalAttempted,
          correctCount,
          incorrectCount,
          accuracyPct:
            totalAttempted > 0
              ? Math.round((correctCount / totalAttempted) * 100)
              : 0,
          totalTimeSec,
          subjectStats: Array.from(subMap.values()),
          chapterStats: Array.from(chMap.values()),
          recentAttempts: localAttempts.slice(0, 8),
          bookmarks: localBookmarks,
        });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (!data) {
    return (
      <Card className="p-8 text-sm text-ink-muted">
        Loading your learning summary...
      </Card>
    );
  }

  const weakChapters = data.chapterStats
    .filter((ch) => ch.attempted >= 1 && ch.correct / ch.attempted < 0.7)
    .sort((a, b) => a.correct / a.attempted - b.correct / b.attempted);

  return (
    <div className="space-y-8">
      {/* Mode Notice */}
      {data.mode === "guest" && (
        <div className="flex flex-col gap-3 rounded-2xl border border-hint/25 bg-hint-soft/65 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-hint" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
              <strong className="font-medium text-ink">
                Local Browser Progress:
              </strong>{" "}
              Showing attempts and bookmarks saved in this browser. Sign in once
              PostgreSQL is connected to sync across devices.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex h-8 w-fit shrink-0 items-center rounded-lg bg-surface px-3 text-xs font-medium text-ink border border-border hover:border-border-strong"
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          icon={<Target className="h-4 w-4 text-accent" aria-hidden="true" />}
          label="Attempted"
          value={String(data.totalAttempted)}
        />
        <MetricCard
          icon={<CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />}
          label="Correct"
          value={String(data.correctCount)}
        />
        <MetricCard
          icon={<XCircle className="h-4 w-4 text-danger" aria-hidden="true" />}
          label="Accuracy"
          value={`${data.accuracyPct}%`}
        />
        <MetricCard
          icon={<Clock className="h-4 w-4 text-hint" aria-hidden="true" />}
          label="Time Spent"
          value={formatDuration(data.totalTimeSec)}
        />
      </div>

      {/* Subject-wise Performance + Weak Topics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="font-serif text-xl font-medium">
            Subject-wise Performance
          </h2>
          {data.subjectStats.length === 0 ? (
            <p className="text-sm text-ink-muted">
              Attempt questions in the{" "}
              <Link href="/questions" className="text-accent underline">
                Question Bank
              </Link>{" "}
              to see your subject accuracy breakdown here.
            </p>
          ) : (
            <div className="space-y-3.5">
              {data.subjectStats.map((sub) => {
                const pct = Math.round((sub.correct / sub.attempted) * 100);
                return (
                  <div key={sub.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{sub.subject}</span>
                      <span className="font-mono text-ink-subtle">
                        {sub.correct}/{sub.attempted} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <h2 className="font-serif text-xl font-medium">
            Topics Needing Focus
          </h2>
          {weakChapters.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {data.totalAttempted === 0
                ? "Weak chapters will automatically surface as you solve problems."
                : "Great accuracy so far — no weak chapters flagged yet!"}
            </p>
          ) : (
            <div className="space-y-2.5">
              {weakChapters.map((ch) => {
                const pct = Math.round((ch.correct / ch.attempted) * 100);
                return (
                  <div
                    key={`${ch.subject}-${ch.chapter}`}
                    className="flex items-center justify-between rounded-xl border border-hint/25 bg-hint-soft/50 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-ink">{ch.chapter}</p>
                      <p className="text-xs text-ink-subtle">{ch.subject}</p>
                    </div>
                    <Badge tone="hint">{pct}% accuracy</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Chapter Accuracy Table (detailed on /analytics) */}
      {variant === "analytics" && (
        <Card className="space-y-4 overflow-x-auto">
          <h2 className="font-serif text-xl font-medium">
            Chapter-wise Breakdown
          </h2>
          {data.chapterStats.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No chapter-level activity recorded yet.
            </p>
          ) : (
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-ink-subtle">
                  <th className="pb-2 font-medium">Chapter</th>
                  <th className="pb-2 font-medium">Subject</th>
                  <th className="pb-2 font-medium">Attempts</th>
                  <th className="pb-2 font-medium">Accuracy</th>
                  <th className="pb-2 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {data.chapterStats.map((ch) => (
                  <tr key={`${ch.subject}-${ch.chapter}`}>
                    <td className="py-3 font-medium text-ink">{ch.chapter}</td>
                    <td className="py-3 text-ink-muted">{ch.subject}</td>
                    <td className="py-3 font-mono text-xs">{ch.attempted}</td>
                    <td className="py-3 font-mono text-xs">
                      {Math.round((ch.correct / ch.attempted) * 100)}%
                    </td>
                    <td className="py-3 font-mono text-xs">
                      {formatDuration(ch.timeSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      {/* Recent Attempts & Bookmarks */}
      {variant === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-medium">
                Recently Attempted
              </h2>
              <Link
                href="/questions"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                Continue practising
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            {data.recentAttempts.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No attempts yet. Pick your first problem from the Question Bank.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.recentAttempts.map((att, idx) => (
                  <Link
                    key={`${att.questionId}-${idx}`}
                    href={`/questions/${encodeURIComponent(att.questionId)}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-canvas px-4 py-3 transition-colors hover:border-border-strong"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {att.title ?? att.publicCode}
                      </p>
                      <p className="text-xs text-ink-subtle">
                        {att.examShortName} · {att.subjectName} ·{" "}
                        {formatDuration(att.timeSpentSec)}
                      </p>
                    </div>
                    <Badge
                      tone={
                        att.isCorrect === true
                          ? "success"
                          : att.isCorrect === false
                            ? "danger"
                            : "outline"
                      }
                    >
                      {att.isCorrect === true
                        ? "Correct"
                        : att.isCorrect === false
                          ? "Review"
                          : "Saved"}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="font-serif text-xl font-medium">
                Bookmarked for Revision
              </h2>
            </div>
            {data.bookmarks.length === 0 ? (
              <p className="text-sm text-ink-muted">
                Click &ldquo;Revisit Later&rdquo; on any question to build your
                personal revision queue.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.bookmarks.map((bm) => (
                  <Link
                    key={bm.questionId}
                    href={`/questions/${encodeURIComponent(bm.questionId)}`}
                    className="flex items-center justify-between rounded-xl border border-border bg-canvas px-4 py-3 transition-colors hover:border-border-strong"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {bm.title ?? bm.publicCode}
                      </p>
                      <p className="text-xs text-ink-subtle">
                        {bm.examShortName} · {bm.subjectName}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card className="space-y-2 p-5">
      <div className="flex items-center gap-2 text-xs font-medium text-ink-subtle">
        {icon}
        <span>{label}</span>
      </div>
      <p className="font-serif text-3xl font-medium text-ink">{value}</p>
    </Card>
  );
}
