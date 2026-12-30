import { PrismaClient } from "@prisma/client";
import {
  SANDBOX_EXAMS,
  SANDBOX_SUBJECTS,
} from "../src/server/questions/sandbox-data";

/**
 * Idempotent database seed script.
 * Seeds ONLY:
 *   - Examination definitions (JEE Main, JEE Advanced, NEET UG, NSEC, IOQC)
 *   - Subjects, Chapters, and Topics taxonomy
 *   - Default placeholder SiteProfile (no invented creator personal info)
 *
 * Intentionally seeds ZERO fabricated PYQs. Import authentic PYQs via /admin/import.
 */
const prisma = new PrismaClient();

async function main() {
  for (const [idx, sub] of SANDBOX_SUBJECTS.entries()) {
    const subject = await prisma.subject.upsert({
      where: { slug: sub.slug },
      update: { name: sub.name, sortOrder: idx },
      create: { slug: sub.slug, name: sub.name, sortOrder: idx },
    });

    for (const [chIdx, ch] of sub.chapters.entries()) {
      const chapter = await prisma.chapter.upsert({
        where: { subjectId_slug: { subjectId: subject.id, slug: ch.slug } },
        update: { name: ch.name, sortOrder: chIdx },
        create: {
          subjectId: subject.id,
          slug: ch.slug,
          name: ch.name,
          sortOrder: chIdx,
        },
      });

      for (const [tIdx, t] of ch.topics.entries()) {
        await prisma.topic.upsert({
          where: { chapterId_slug: { chapterId: chapter.id, slug: t.slug } },
          update: { name: t.name, sortOrder: tIdx },
          create: {
            chapterId: chapter.id,
            slug: t.slug,
            name: t.name,
            sortOrder: tIdx,
          },
        });
      }
    }
  }

  for (const [idx, ex] of SANDBOX_EXAMS.entries()) {
    const exam = await prisma.exam.upsert({
      where: { slug: ex.slug },
      update: {
        name: ex.name,
        shortName: ex.shortName,
        category: ex.category,
        description: ex.description,
        sortOrder: idx,
      },
      create: {
        slug: ex.slug,
        name: ex.name,
        shortName: ex.shortName,
        category: ex.category,
        description: ex.description,
        sortOrder: idx,
      },
    });

    for (const [sIdx, subSlug] of ex.subjectSlugs.entries()) {
      const subject = await prisma.subject.findUnique({
        where: { slug: subSlug },
      });
      if (!subject) continue;
      await prisma.examSubject.upsert({
        where: {
          examId_subjectId: { examId: exam.id, subjectId: subject.id },
        },
        update: { sortOrder: sIdx },
        create: { examId: exam.id, subjectId: subject.id, sortOrder: sIdx },
      });
    }
  }

  await prisma.siteProfile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      platformName: "VISHWANATH-CHEMISTRY",
      socialLinksJson: [],
    },
  });

  console.log("Seed complete: exams, syllabus taxonomy, and placeholder SiteProfile ready.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
