"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Award, GraduationCap, ShieldCheck } from "lucide-react";
import { CREATOR_PROFILE, SITE_CONFIG } from "@/lib/site-config";
import { Badge } from "@/components/ui/badge";

export function LandingHero() {
  return (
    <section className="relative overflow-hidden border-b border-border/70">
      {/* Subtle archival dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.16]"
        style={{
          backgroundImage:
            "radial-gradient(var(--border-strong) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Brand Headline & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent" className="py-1 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {SITE_CONFIG.name}
              </Badge>
              <Badge tone="hint" className="py-1 text-xs">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                {CREATOR_PROFILE.experienceBadge}
              </Badge>
            </div>

            <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
              Learn to{" "}
              <span className="italic text-accent">reason through</span> hard
              problems — not memorize their answers.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Founded by{" "}
              <strong className="font-semibold text-ink">
                {CREATOR_PROFILE.displayName}
              </strong>
              , a pioneer educator with over 20 years of teaching experience who
              has guided countless students into the IITs. Built for JEE Main,
              JEE Advanced, NEET UG, and Science Olympiads.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/exams"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-medium text-accent-ink shadow-xs transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                Browse Question Bank
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#methodology"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 text-sm font-medium text-ink transition-colors hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Try the 3-Stage Method
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-ink-subtle">
              <span>JEE Main</span>
              <span aria-hidden="true">·</span>
              <span>JEE Advanced</span>
              <span aria-hidden="true">·</span>
              <span>NEET UG</span>
              <span aria-hidden="true">·</span>
              <span>NSEC &amp; IOQC</span>
            </div>
          </motion.div>

          {/* Right: Creator Portrait Feature Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_24px_60px_-34px_rgba(24,24,24,0.22)]">
              <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-surface-subtle">
                <Image
                  src={CREATOR_PROFILE.photoUrl}
                  alt={`${CREATOR_PROFILE.displayName} — Founder & Pioneer Educator`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white">
                  <div>
                    <p className="font-serif text-xl font-medium leading-tight">
                      {CREATOR_PROFILE.displayName}
                    </p>
                    <p className="mt-0.5 text-xs text-white/85">
                      Founder · {SITE_CONFIG.name}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/18 px-3 py-1 text-[11px] font-medium backdrop-blur-md">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    20+ Yrs
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-border border-t border-border bg-surface px-2 py-3.5 text-center">
                {CREATOR_PROFILE.highlights.map((item) => (
                  <div key={item.label} className="px-2">
                    <p className="font-serif text-sm font-medium text-ink">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-ink-subtle">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
