import Link from "next/link";
import { ArrowRight, FileUp, ListChecks, ShieldAlert, UserRound } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getCurrentUser, isDatabaseConfigured } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminHomePage() {
  const dbReady = isDatabaseConfigured();
  const user = dbReady ? await getCurrentUser() : null;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-6 sm:py-12">
        <div className="space-y-2">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Content Administration
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            Admin CMS &amp; Verification Workflow
          </h1>
          <p className="max-w-2xl text-sm text-ink-muted">
            Manage authentic PYQs through a strict{" "}
            <span className="font-mono text-xs text-ink">
              DRAFT → IN_REVIEW → VERIFIED → PUBLISHED
            </span>{" "}
            lifecycle, attach YouTube links, bulk-import CSV/JSON files, and
            update the About the Creator section.
          </p>
        </div>

        {(!dbReady || !user || (user.role !== "ADMIN" && user.role !== "REVIEWER")) && (
          <div className="flex items-start gap-3 rounded-2xl border border-hint/25 bg-hint-soft/65 px-5 py-4 text-sm">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-hint" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium text-ink">
                {!dbReady
                  ? "PostgreSQL not connected — Dry-Run Validator Active"
                  : !user
                    ? "Sign in required for write actions"
                    : "Admin or Reviewer role required"}
              </p>
              <p className="text-xs leading-relaxed text-ink-muted">
                All mutating CMS endpoints strictly enforce server-side RBAC. You
                can still test CSV/JSON formatting safely using the dry-run Bulk
                Importer below.
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-3">
          <Card className="flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <FileUp className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-xl font-medium">
                Bulk CSV / JSON Import
              </h2>
              <p className="text-sm text-ink-muted">
                Dry-run validate batches against Zod provenance rules, download
                a sample template, and commit verified rows as drafts.
              </p>
            </div>
            <Link
              href="/admin/import"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              Open Bulk Importer
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <ListChecks className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-xl font-medium">
                Questions &amp; YouTube Links
              </h2>
              <p className="text-sm text-ink-muted">
                Review drafts, verify authenticity, publish approved PYQs, and
                attach or update individual YouTube explanation URLs.
              </p>
            </div>
            <Link
              href="/admin/questions"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              Manage Questions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-xl font-medium">
                About the Creator
              </h2>
              <p className="text-sm text-ink-muted">
                Replace landing-page placeholders with your photo, name, short
                bio, motivation, and verified social media handles.
              </p>
            </div>
            <div className="flex items-center justify-between">
              <Link
                href="/admin/profile"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                Edit Creator Profile
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Badge tone="outline">Admin</Badge>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
