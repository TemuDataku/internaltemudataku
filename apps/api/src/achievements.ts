import type { Prisma } from "@prisma/client";

type Tx = Prisma.TransactionClient;

export function isExecutive(position: string) {
  return /\b(?:c[a-z]{1,3}o|chief\b.*\bofficer|c[- ]?level)\b/i.test(
    position.trim().replaceAll("_", " "),
  );
}

export async function achievements(tx: Tx, memberId: string, code?: string) {
  const [courses, work, awards, member, definitions] = await Promise.all([
    tx.course.findMany({
      where: {
        category: { not: "SOP" },
        lessons: { some: { reads: { some: { memberId } } } },
      },
      select: {
        id: true,
        title: true,
        category: true,
        lessons: {
          select: {
            version: true,
            reads: {
              where: { memberId },
              select: { version: true, completedAt: true },
            },
          },
        },
      },
    }),
    tx.submission.findMany({
      where: { memberId },
      orderBy: { submittedAt: "desc" },
      select: {
        assignmentId: true,
        submittedAt: true,
        grade: true,
        feedback: true,
        url: true,
        assignment: {
          select: {
            batch: true,
            due: true,
            course: { select: { id: true, title: true, category: true } },
          },
        },
      },
    }),
    tx.badge.findMany({ where: { memberId, code } }),
    tx.member.findUniqueOrThrow({
      where: { id: memberId },
      select: { profilePosition: true, position: true },
    }),
    tx.badgeDefinition.findMany({
      where: { code },
      orderBy: { name: "asc" },
      include: {
        course: { select: { id: true, category: true, title: true } },
      },
    }),
  ]);
  const completed = courses
    .flatMap(({ lessons, ...course }) => {
      if (!lessons.every((l) => l.reads[0]?.version === l.version)) return [];
      const last = Math.max(
        ...lessons.map((l) => l.reads[0].completedAt.getTime()),
      );
      return [{ ...course, completedAt: new Date(last) }];
    })
    .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());

  const exempt = isExecutive(member.profilePosition ?? member.position);
  const badges = definitions.flatMap(
    ({ code, name, description, icon, rule, course, target, active }) => {
      const earnedAt = awards.find((a) => a.code === code)?.earnedAt ?? null;
      if (!earnedAt && (exempt || !active)) return [];
      let count = 0,
        goal = target ?? 1;
      if (course) {
        const finished = completed.some((c) => c.id === course.id);
        const passed =
          target !== null &&
          work.some(
            (w) =>
              w.assignment.course.id === course.id && (w.grade ?? 0) >= target,
          );
        count = Number(finished) + Number(passed);
        goal = target === null ? 1 : 2;
      } else if (rule === "SCORE") {
        count = Math.max(0, ...work.map((w) => w.grade ?? 0));
      } else if (rule === "ONTIME") {
        count = work.filter((w) => w.submittedAt <= w.assignment.due).length;
      } else if (rule === "CLASSES") {
        count = completed.filter((c) => c.category === "Internal Class").length;
      }
      return [
        {
          code,
          name,
          description,
          icon,
          rule,
          course,
          target,
          count,
          goal,
          earnedAt,
        },
      ];
    },
  );
  badges.sort(
    (a, b) => Number(b.code === "starter") - Number(a.code === "starter"),
  );
  const projects = work.map(({ assignment, ...w }) => ({
    ...w,
    title: assignment.course.title,
    batch: assignment.batch,
  }));
  return { badges, completed, projects, exempt };
}

export async function awardBadges(tx: Tx, memberId: string, code?: string) {
  await tx.$queryRaw`SELECT id FROM "Member" WHERE id = ${memberId}::uuid FOR NO KEY UPDATE`;
  const { badges } = await achievements(tx, memberId, code);
  const data = badges
    .filter((b) => !b.earnedAt && b.count >= b.goal)
    .map(({ code }) => ({ memberId, code }));
  if (data.length) await tx.badge.createMany({ data, skipDuplicates: true });
}
