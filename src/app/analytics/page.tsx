import { AppHeader } from "@/components/layout/app-header";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const dynamic = "force-dynamic";

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />
      <main className="mx-auto max-w-7xl space-y-6 px-5 py-10 sm:px-6 sm:py-12">
        <div className="space-y-2">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Progress &amp; Analytics
          </p>
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            Calm, actionable study insights
          </h1>
          <p className="text-sm text-ink-muted">
            Accuracy, time spent, and chapter-level weak areas — kept simple so
            you can focus on learning.
          </p>
        </div>
        <DashboardClient variant="analytics" />
      </main>
    </div>
  );
}
