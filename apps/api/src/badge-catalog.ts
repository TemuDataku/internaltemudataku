import { BadRequestException, ConflictException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "./auth";
import { awardBadges, isExecutive } from "./achievements";

const icons = {
  starter: "Roket",
  writer: "Pena",
  designer: "Buku",
  graphic: "Palet",
  video: "Papan film",
  marketing: "Grafik",
  social: "Hati",
  talent: "Kaca pembesar",
  fullstack: "Kode",
  ux: "Kursor",
  curriculum: "Diploma",
  community: "Diskusi",
  creative: "Kamera",
  hr: "Tim",
  web: "Laptop",
  research: "Labu riset",
  support: "Headset",
  management: "Kompas",
  outstanding: "Piala",
  ontime: "Stopwatch",
  continuous: "Topi wisuda",
};
const eligible = (c: { category: string; title: string }) =>
  ["Umum", "Divisi", "Posisi"].includes(c.category) && !isExecutive(c.title);

export const badgeAction = z.object({
  op: z.literal("badge"),
  code: z.string().min(1).max(64).optional(),
  version: z.number().int().positive().optional(),
  name: z.string().trim().min(1).max(90),
  description: z.string().trim().min(1).max(200),
  icon: z.string().refine((key) => Object.hasOwn(icons, key)),
  rule: z.enum(["PATH", "SCORE", "ONTIME", "CLASSES"]),
  courseId: z.uuid().nullable(),
  target: z.number().int().min(1).max(999).nullable(),
  active: z.boolean(),
});

export async function badgeCatalog(
  courses: { id: string; category: string; title: string }[],
) {
  const definitions = await db.badgeDefinition.findMany({
    include: { _count: { select: { awards: true } } },
    orderBy: { name: "asc" },
  });
  return {
    definitions,
    icons,
    paths: courses.filter(eligible).map((c) => c.id),
  };
}

export async function saveBadge(input: z.infer<typeof badgeAction>) {
  const { op, code, version, ...fields } = input;
  const { rule, courseId, target } = fields;
  if (
    !!code !== !!version ||
    (rule === "PATH") !== !!courseId ||
    (rule !== "PATH" && target === null) ||
    ((rule === "SCORE" || rule === "PATH") && target !== null && target > 100)
  )
    throw new BadRequestException("Periksa jalur dan target badge.");
  try {
    return await db.$transaction(
      async (tx) => {
        if (courseId) {
          const path = await tx.course.findUnique({ where: { id: courseId } });
          if (!path || !eligible(path))
            throw new BadRequestException(
              "Jalur ini tidak tersedia untuk badge.",
            );
        }
        const key = code ?? randomUUID();
        if (code) {
          const updated = await tx.badgeDefinition.updateMany({
            where: {
              code,
              version,
              OR: [{ rule, courseId }, { awards: { none: {} } }],
            },
            data: { ...fields, version: { increment: 1 } },
          });
          if (!updated.count)
            throw new ConflictException(
              "Badge sudah berubah atau sudah diraih. Muat ulang sebelum mengedit.",
            );
        } else {
          await tx.badgeDefinition.create({ data: { code: key, ...fields } });
        }
        if (fields.active) {
          const members = await tx.member.findMany({
            where: {
              badges: { none: { code: key } },
              OR: [{ reads: { some: {} } }, { work: { some: {} } }],
            },
            select: { id: true },
            orderBy: { id: "asc" },
          });
          for (const m of members) await awardBadges(tx, m.id, key);
        }
        return { code: key };
      },
      { timeout: 15000 },
    );
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new ConflictException("Nama badge sudah digunakan.");
    throw e;
  }
}
