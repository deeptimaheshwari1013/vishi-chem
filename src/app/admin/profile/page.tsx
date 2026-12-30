"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AdminProfilePage() {
  const [platformName, setPlatformName] = useState("VISHWANATH-CHEMISTRY");
  const [creatorName, setCreatorName] = useState("");
  const [creatorTagline, setCreatorTagline] = useState("");
  const [creatorBio, setCreatorBio] = useState("");
  const [creatorMotivation, setCreatorMotivation] = useState("");
  const [status, setStatus] = useState<{ tone: "success" | "danger" | "hint"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/admin/site-profile").catch(() => null);
      if (!res) return;
      const data = (await res.json()) as {
        profile?: {
          platformName: string;
          creatorName: string | null;
          creatorTagline: string | null;
          creatorBio: string | null;
          creatorMotivation: string | null;
        } | null;
        error?: string;
      };
      if (!res.ok) {
        setStatus({ tone: "hint", text: data.error ?? "Admin authentication required to edit creator profile." });
        return;
      }
      if (data.profile) {
        setPlatformName(data.profile.platformName);
        setCreatorName(data.profile.creatorName ?? "");
        setCreatorTagline(data.profile.creatorTagline ?? "");
        setCreatorBio(data.profile.creatorBio ?? "");
        setCreatorMotivation(data.profile.creatorMotivation ?? "");
      }
    }
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/site-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformName,
          creatorName: creatorName || null,
          creatorTagline: creatorTagline || null,
          creatorBio: creatorBio || null,
          creatorMotivation: creatorMotivation || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({ tone: "danger", text: data.error ?? "Could not save profile." });
        return;
      }
      setStatus({ tone: "success", text: "Creator profile saved to PostgreSQL." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-5 py-10 sm:px-6 sm:py-12">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Admin CMS
        </Link>

        <h1 className="font-serif text-3xl font-medium tracking-tight">
          About the Creator Settings
        </h1>

        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <Field label="Platform Name" value={platformName} onChange={setPlatformName} />
            <Field label="Creator Name" value={creatorName} onChange={setCreatorName} placeholder="Your full name" />
            <Field label="Short Role / Tagline" value={creatorTagline} onChange={setCreatorTagline} placeholder="e.g. Founder & Educator" />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-muted">Short Introduction</label>
              <textarea
                rows={3}
                value={creatorBio}
                onChange={(e) => setCreatorBio(e.target.value)}
                className="w-full rounded-xl border border-border bg-canvas p-3 text-sm text-ink"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-muted">Motivation Behind Building This Platform</label>
              <textarea
                rows={3}
                value={creatorMotivation}
                onChange={(e) => setCreatorMotivation(e.target.value)}
                className="w-full rounded-xl border border-border bg-canvas p-3 text-sm text-ink"
              />
            </div>

            {status && (
              <div
                role="status"
                className={
                  status.tone === "success"
                    ? "rounded-xl border border-success/25 bg-success-soft px-4 py-2.5 text-xs text-success"
                    : status.tone === "hint"
                      ? "rounded-xl border border-hint/25 bg-hint-soft px-4 py-2.5 text-xs text-ink"
                      : "rounded-xl border border-danger/25 bg-danger-soft px-4 py-2.5 text-xs text-danger"
                }
              >
                {status.text}
              </div>
            )}

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Creator Profile"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-ink-muted">{label}</label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink"
      />
    </div>
  );
}
