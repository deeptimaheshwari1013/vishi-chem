import { NextResponse } from "next/server";
import { getCurrentUser, isDatabaseConfigured } from "@/server/auth/session";
import { prisma } from "@/server/db/client";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      mode: "guest",
      authenticated: false,
      databaseConfigured: false,
    });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({
      mode: "guest",
      authenticated: false,
      databaseConfigured: true,
    });
  }

  const [attempts, bookmarks] = await Promise.all([
    prisma.attempt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        question: {
          select: {
            id: true,
            publicCode: true,
            title: true,
            exam: { select: { shortName: true } },
            subject: { select: { name: true, slug: true } },
            primaryChapter: { select: { name: true, slug: true } },
          },
        },
      },
    }),
    prisma.bookmark.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        question: {
          select: {
            id: true,
            publicCode: true,
            title: true,
            exam: { select: { shortName: true } },
            subject: { select: { name: true } },
          },
        },
      },
    }),
  ]);

  const totalAttempted = attempts.length;
  const correctCount = attempts.filter((a) => a.isCorrect === true).length;
  const incorrectCount = attempts.filter((a) => a.isCorrect === false).length;
  const totalTimeSec = attempts.reduce((sum, a) => sum + a.timeSpentSec, 0);

  const bySubjectMap = new Map<
    string,
    { subject: string; attempted: number; correct: number }
  >();
  const byChapterMap = new Map<
    string,
    { chapter: string; subject: string; attempted: number; correct: number; timeSec: number }
  >();

  for (const att of attempts) {
    const subName = att.question.subject.name;
    const sub = bySubjectMap.get(subName) ?? {
      subject: subName,
      attempted: 0,
      correct: 0,
    };
    sub.attempted += 1;
    if (att.isCorrect === true) sub.correct += 1;
    bySubjectMap.set(subName, sub);

    const chKey = `${att.question.subject.slug}:${att.question.primaryChapter.slug}`;
    const ch = byChapterMap.get(chKey) ?? {
      chapter: att.question.primaryChapter.name,
      subject: subName,
      attempted: 0,
      correct: 0,
      timeSec: 0,
    };
    ch.attempted += 1;
    if (att.isCorrect === true) ch.correct += 1;
    ch.timeSec += att.timeSpentSec;
    byChapterMap.set(chKey, ch);
  }

  return NextResponse.json({
    mode: "database",
    authenticated: true,
    databaseConfigured: true,
    user: { name: user.name, email: user.email, role: user.role },
    summary: {
      totalAttempted,
      correctCount,
      incorrectCount,
      accuracyPct:
        totalAttempted > 0
          ? Math.round((correctCount / totalAttempted) * 100)
          : 0,
      totalTimeSec,
    },
    subjectStats: Array.from(bySubjectMap.values()),
    chapterStats: Array.from(byChapterMap.values()),
    recentAttempts: attempts.slice(0, 8).map((a) => ({
      questionId: a.question.id,
      publicCode: a.question.publicCode,
      title: a.question.title,
      examShortName: a.question.exam.shortName,
      subjectName: a.question.subject.name,
      isCorrect: a.isCorrect,
      timeSpentSec: a.timeSpentSec,
      createdAt: a.createdAt.toISOString(),
    })),
    bookmarks: bookmarks.map((b) => ({
      questionId: b.question.id,
      publicCode: b.question.publicCode,
      title: b.question.title,
      examShortName: b.question.exam.shortName,
      subjectName: b.question.subject.name,
      createdAt: b.createdAt.toISOString(),
    })),
  });
}
