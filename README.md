# Vichara (Placeholder Brand) — Competitive Examination Learning Platform

A complete, learning-first competitive examination platform for **JEE Main**, **JEE Advanced**, **NEET UG**, and national **Science Olympiads** (**NSEC**, **IOQC**, and extensible to more).

> Strict authenticity & honesty: **zero fabricated PYQs**, **zero invented creator details**, and **zero exposed secrets**. When PostgreSQL (`DATABASE_URL`) or Gemini (`GEMINI_API_KEY`) are not configured yet, the platform clearly labels sandbox/dry-run states instead of faking data or responses.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack) + TypeScript strict mode
- **UI & Motion**: Tailwind CSS v4 (warm archival-paper light mode + calm obsidian dark mode) + Framer Motion + Lucide icons
- **Math & Chemistry**: KaTeX (`trust: false`) + `mhchem` + XSS-safe `RichMathText` token renderer
- **Database**: PostgreSQL + Prisma ORM v6 (`prisma/schema.prisma`, idempotent `prisma/seed.ts`)
- **Auth & Security**: Argon2id password hashing, SHA-256 hashed DB sessions, `HttpOnly`/`SameSite=Lax` cookies, CSRF origin check, RBAC (`STUDENT` / `REVIEWER` / `ADMIN`), sliding-window rate limiter, strict CSP & security headers
- **AI Personal Tutor**: Server-side Gemini API proxy with stage-aware anti-spoiler prompts, exam-level calibration, and clear AI-vs-verified disclaimers
- **Video Explanations**: On-demand privacy-enhanced YouTube embeds (`youtube-nocookie.com`)
- **Testing**: Vitest

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run db:validate && npm run db:generate
npm run dev
```

### Connecting Live PostgreSQL & AI

1. Set `DATABASE_URL` (local Postgres or free-tier Neon/Supabase) and `SESSION_SECRET` (`openssl rand -hex 32`) in `.env.local`.
2. Push migrations & seed exams/syllabus taxonomy (zero fabricated PYQs):
   ```bash
   npm run db:migrate
   npx tsx prisma/seed.ts
   ```
3. Set `GEMINI_API_KEY` in `.env.local` to activate the live AI Personal Tutor inside `/questions/[id]`.
4. Import authentic PYQs via `/admin/import` (dry-run CSV/JSON validation works even before PostgreSQL is connected).

## Routes Overview

| Route | Purpose |
| :--- | :--- |
| `/` | Landing page, interactive 3-stage method preview, exam tracks, features, creator placeholder |
| `/exams` | Examination Selection Hub (JEE Main, JEE Adv, NEET UG, NSEC, IOQC) |
| `/questions` | Filterable Question Bank (exam, subject, cascading chapter/topic, year, difficulty, format, search) |
| `/questions/[id]` | Full 3-Stage Workspace: all 6 input formats, timer, reset, bookmark, progressive hints, animated Step-Timeline Solution Player, optional YouTube modal, AI Personal Tutor drawer |
| `/dashboard` | Student Dashboard (recent attempts, bookmarks, subject accuracy, weak topics) |
| `/analytics` | Detailed chapter-wise accuracy & time-spent breakdown |
| `/login`, `/register` | Secure Argon2id email/password authentication |
| `/admin` | Admin CMS hub (`DRAFT → IN_REVIEW → VERIFIED → PUBLISHED` workflow) |
| `/admin/import` | Bulk CSV/JSON importer with dry-run Zod validation & sample JSON template |
| `/admin/questions` | Verification queue & per-question YouTube URL manager |
| `/admin/profile` | Editable *About the Creator* settings |

## Verification Commands

```bash
npm run db:validate
npm run typecheck
npm test
npm run build
```

## All 10 Milestones Implemented

- [x] **M1**: Project architecture, design system, PostgreSQL schema, Zod contracts, scoring engine, security headers
- [x] **M2**: Landing page, sticky responsive navigation, interactive 3-stage demo, creator placeholder
- [x] **M3**: Examination selection hub (`/exams`) & faceted Question Bank (`/questions`)
- [x] **M4**: Question-solving workspace (`/questions/[id]`) with all 6 question formats, grading, timer, reset, bookmarks
- [x] **M5**: Progressive multi-level hints & declarative Animated Solution Player (5 DSL visual types + controls + shortcuts)
- [x] **M6**: Privacy-enhanced YouTube video modal (shown only when a video ID is attached)
- [x] **M7**: Context-aware, stage-calibrated AI Personal Tutor drawer + rate-limited server proxy
- [x] **M8**: Argon2id auth routes, `/login`, `/register`, `/dashboard`, and `/analytics`
- [x] **M9**: RBAC Admin CMS (`/admin`), bulk CSV/JSON importer (`/admin/import`), YouTube manager, creator profile editor
- [x] **M10**: Idempotent seed script, expanded unit test suite, security headers, production build verification
