"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileUp, ShieldAlert } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ValidationReport {
  format: "json" | "csv";
  totalRows: number;
  validCount: number;
  errorCount: number;
  errors: {
    rowNumber: number;
    publicCode: string | null;
    issues: { field: string; message: string }[];
  }[];
  previewCodes: {
    publicCode: string;
    examSlug: string;
    questionType: string;
    isAuthenticPyq: boolean;
  }[];
}

const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  [
    {
      publicCode: "SAMPLE-JEEM-PHY-01",
      examSlug: "jee-main",
      subjectSlug: "physics",
      chapterSlug: "mechanics-energy",
      topicSlugs: ["conservation-of-energy"],
      examYear: 2024,
      paperLabel: "Replace with exact shift/paper",
      questionType: "MCQ_SINGLE",
      difficulty: "MEDIUM",
      title: "Replace with question title",
      promptMarkdown: "Replace with verified problem text supporting $LaTeX$ and $\\ce{H2O}$.",
      options: {
        kind: "MCQ_SINGLE",
        choices: [
          { id: "A", label: "A", contentMarkdown: "Option A" },
          { id: "B", label: "B", contentMarkdown: "Option B" },
          { id: "C", label: "C", contentMarkdown: "Option C" },
          { id: "D", label: "D", contentMarkdown: "Option D" },
        ],
      },
      answerKey: { kind: "MCQ_SINGLE", correctOptionId: "A" },
      scoringConfig: {
        correctMarks: 4,
        incorrectMarks: -1,
        unattemptedMarks: 0,
        partialCreditMode: "none",
      },
      provenance: {
        isAuthenticPyq: true,
        sourceName: "Official Exam Paper (verify exact source)",
        sourceReference: "Paper / Question number",
        licenseStatus: "PUBLIC_EXAM_PAPER",
      },
    },
  ],
  null,
  2,
);

export default function AdminImportPage() {
  const [format, setFormat] = useState<"json" | "csv">("json");
  const [content, setContent] = useState("");
  const [filename, setFilename] = useState("import.json");
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    const detected = file.name.toLowerCase().endsWith(".csv") ? "csv" : "json";
    setFormat(detected);
    setContent(await file.text());
    setReport(null);
    setStatusMsg(null);
  };

  const handleValidate = async () => {
    if (!content.trim()) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/import/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ format, content }),
      });
      const data = (await res.json()) as ValidationReport & { error?: string };
      if (!res.ok) {
        setStatusMsg({ tone: "danger", text: data.error ?? "Validation request failed." });
        return;
      }
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/import/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename, format, content }),
      });
      const data = (await res.json()) as { committed?: number; error?: string };
      if (!res.ok) {
        setStatusMsg({ tone: "danger", text: data.error ?? "Import commit failed." });
        return;
      }
      setStatusMsg({
        tone: "success",
        text: `Imported ${data.committed} question(s) transactionally as DRAFT. Review and verify before publishing.`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-5 py-10 sm:px-6 sm:py-12">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Admin CMS
        </Link>

        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-medium tracking-tight">
            Bulk CSV / JSON Question Importer
          </h1>
          <p className="text-sm text-ink-muted">
            Every row is validated against strict Zod schemas and authenticity
            provenance rules before entering PostgreSQL as{" "}
            <span className="font-mono text-xs text-ink">DRAFT</span>.
          </p>
        </div>

        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={format === "json" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setFormat("json")}
              >
                JSON
              </Button>
              <Button
                type="button"
                variant={format === "csv" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setFormat("csv")}
              >
                CSV
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFormat("json");
                  setFilename("sample-template.json");
                  setContent(SAMPLE_JSON_TEMPLATE);
                  setReport(null);
                }}
              >
                Load Sample JSON Template
              </Button>
              <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-ink hover:border-border-strong">
                <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                Upload File
                <input
                  type="file"
                  accept=".json,.csv,application/json,text/csv"
                  onChange={(e) => void handleFileChange(e)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <textarea
            rows={12}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setReport(null);
            }}
            placeholder={
              format === "json"
                ? "Paste a JSON array of questions or upload a .json file..."
                : "Paste CSV rows (headers: publicCode,examSlug,subjectSlug,chapterSlug,topicSlugs,examYear,questionType,difficulty,promptMarkdown,optionsJson,answerKeyJson,isAuthenticPyq,sourceName,licenseStatus)..."
            }
            className="w-full rounded-2xl border border-border bg-canvas p-4 font-mono text-xs text-ink focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              disabled={!content.trim() || loading}
              onClick={() => void handleValidate()}
            >
              Dry-Run Validate
            </Button>
            {report && report.errorCount === 0 && report.validCount > 0 && (
              <Button
                type="button"
                variant="secondary"
                disabled={loading}
                onClick={() => void handleCommit()}
              >
                Commit {report.validCount} Row(s) as Draft
              </Button>
            )}
          </div>

          {statusMsg && (
            <div
              role="status"
              className={
                statusMsg.tone === "success"
                  ? "rounded-xl border border-success/25 bg-success-soft px-4 py-3 text-sm text-success"
                  : "rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
              }
            >
              {statusMsg.text}
            </div>
          )}
        </Card>

        {report && (
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl font-medium">
                Dry-Run Validation Report
              </h2>
              <div className="flex items-center gap-2">
                <Badge tone="neutral">Total: {report.totalRows}</Badge>
                <Badge tone="success">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Valid: {report.validCount}
                </Badge>
                {report.errorCount > 0 && (
                  <Badge tone="danger">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    Errors: {report.errorCount}
                  </Badge>
                )}
              </div>
            </div>

            {report.errors.length > 0 && (
              <div className="space-y-2">
                {report.errors.map((err) => (
                  <div
                    key={`${err.rowNumber}-${err.publicCode ?? "none"}`}
                    className="rounded-xl border border-danger/20 bg-danger-soft/60 p-3 text-xs"
                  >
                    <p className="font-mono font-medium text-danger">
                      Row {err.rowNumber}
                      {err.publicCode ? ` (${err.publicCode})` : ""}
                    </p>
                    <ul className="mt-1 space-y-0.5 text-ink">
                      {err.issues.map((i, idx) => (
                        <li key={idx}>
                          <span className="font-mono text-ink-muted">{i.field}:</span>{" "}
                          {i.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {report.previewCodes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {report.previewCodes.map((p) => (
                  <Badge key={p.publicCode} tone={p.isAuthenticPyq ? "success" : "hint"}>
                    {p.publicCode} · {p.examSlug} · {p.questionType}
                  </Badge>
                ))}
              </div>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}
