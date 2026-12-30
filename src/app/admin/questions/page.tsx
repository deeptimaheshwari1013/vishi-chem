"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, PlaySquare, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface AdminQuestionRow {
  id: string;
  publicCode: string;
  title: string | null;
  status: string;
  isAuthenticPyq: boolean;
  examYear: number | null;
  questionType: string;
  difficulty: string;
  youtubeVideoId: string | null;
  videoTitle: string | null;
  exam: { shortName: string };
  subject: { name: string };
}

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<AdminQuestionRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [videoDrafts, setVideoDrafts] = useState<Record<string, string>>({});

  const loadQuestions = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/questions");
      const data = (await res.json()) as {
        questions?: AdminQuestionRow[];
        error?: string;
      };
      if (!res.ok) {
        setNotice(data.error ?? "Admin access required.");
        return;
      }
      setQuestions(data.questions ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadQuestions();
  }, []);

  const updateQuestion = async (
    id: string,
    patch: { status?: string; youtubeUrlOrId?: string | null },
  ) => {
    const res = await fetch("/api/admin/questions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setNotice(data.error ?? "Update failed.");
      return;
    }
    await loadQuestions();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-5 py-10 sm:px-6 sm:py-12">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Admin CMS
        </Link>

        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            Question Verification &amp; YouTube Manager
          </h1>
          <p className="text-sm text-ink-muted">
            Attach YouTube links per question and move entries through{" "}
            <span className="font-mono text-xs text-ink">DRAFT → VERIFIED → PUBLISHED</span>.
          </p>
        </div>

        {notice && (
          <Card className="border-hint/25 bg-hint-soft/65 p-5 text-sm text-ink">
            {notice}
          </Card>
        )}

        {!loading && !notice && questions.length === 0 && (
          <Card className="p-8 text-sm text-ink-muted">
            No questions stored in PostgreSQL yet. Use the{" "}
            <Link href="/admin/import" className="text-accent underline">
              Bulk Importer
            </Link>{" "}
            to add your first batch as drafts.
          </Card>
        )}

        <div className="space-y-3">
          {questions.map((q) => (
            <Card key={q.id} className="space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ink-subtle">{q.publicCode}</span>
                  <Badge tone="accent">{q.exam.shortName}</Badge>
                  <Badge tone="outline">{q.subject.name}</Badge>
                  <Badge tone={q.status === "PUBLISHED" ? "success" : "hint"}>
                    {q.status}
                  </Badge>
                  {q.isAuthenticPyq && (
                    <Badge tone="success">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      PYQ {q.examYear ?? ""}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {q.status === "DRAFT" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void updateQuestion(q.id, { status: "VERIFIED" })}
                    >
                      Verify
                    </Button>
                  )}
                  {q.status !== "PUBLISHED" && (
                    <Button
                      size="sm"
                      onClick={() => void updateQuestion(q.id, { status: "PUBLISHED" })}
                    >
                      Publish
                    </Button>
                  )}
                  {q.status === "PUBLISHED" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void updateQuestion(q.id, { status: "ARCHIVED" })}
                    >
                      Archive
                    </Button>
                  )}
                </div>
              </div>

              <p className="font-serif text-lg font-medium text-ink">
                {q.title ?? "Untitled Question"}
              </p>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex flex-1 items-center gap-2">
                  <PlaySquare className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <input
                    type="text"
                    value={videoDrafts[q.id] ?? q.youtubeVideoId ?? ""}
                    onChange={(e) =>
                      setVideoDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Paste YouTube URL or 11-char video ID..."
                    className="h-9 flex-1 rounded-lg border border-border bg-canvas px-3 text-xs text-ink"
                  />
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    void updateQuestion(q.id, {
                      youtubeUrlOrId: (videoDrafts[q.id] ?? q.youtubeVideoId ?? "").trim() || null,
                    })
                  }
                >
                  Save Video Link
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
