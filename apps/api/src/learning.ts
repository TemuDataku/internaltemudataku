import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { badgeAction, badgeCatalog, saveBadge } from "./badge-catalog";
import { achievements, awardBadges } from "./achievements";
import { Member, Prisma } from "@prisma/client";
import type { Response } from "express";
import { z } from "zod";
import {
  Guard,
  admin,
  allowed,
  canOpenErd,
  editor,
  db,
  AuthRequest,
} from "./auth";
import { sendFile, validateFile } from "./files";

const id = z.uuid(),
  title = z.string().trim().min(1).max(160),
  batch = title.max(64);
const url = z.url({ protocol: /^https$/ }).max(2048);
const material = z.object({
  courseId: id,
  title,
  body: z.string().trim().max(50000),
  link: z.union([url, z.literal("")]).optional(),
  lessonId: id.optional(),
  version: z.coerce.number().int().positive().optional(),
});
const action = z.discriminatedUnion("op", [
  badgeAction,
  z.object({
    op: z.literal("create"),
    category: z.enum(["Internal Class", "SOP"]),
    title,
    division: title.nullable(),
  }),
  z.object({
    op: z.literal("member"),
    memberId: id,
    permission: z.enum(["ADMIN", "EDITOR", "PARTICIPANT"]),
    batch: batch.nullable(),
  }),
  z.object({
    op: z.literal("complete"),
    lessonId: id,
    version: z.number().int().positive(),
  }),
  z.object({ op: z.literal("request"), courseId: id }),
  z.object({
    op: z.literal("decide"),
    courseId: id,
    memberId: id,
    decision: z.enum(["APPROVED", "REJECTED"]),
  }),
  z.object({
    op: z.literal("sequence"),
    courseId: id,
    sequential: z.boolean(),
  }),
  z.object({
    op: z.literal("assign"),
    courseId: id,
    batch,
    brief: title.max(6000),
    due: z.iso.date(),
  }),
  z.object({ op: z.literal("submit"), assignmentId: id, url }),
  z.object({
    op: z.literal("grade"),
    assignmentId: id,
    memberId: id,
    grade: z.number().int().min(0).max(100),
    feedback: z.string().trim().max(3000),
    submittedAt: z.iso.datetime(),
  }),
]);
function parse<T>(schema: z.ZodType<T>, raw: unknown) {
  const result = schema.safeParse(raw);
  if (!result.success)
    throw new BadRequestException(
      "Periksa isian dan gunakan HTTPS untuk tautan.",
    );
  return result.data;
}
function requireAccess(ok: boolean) {
  if (!ok) throw new ForbiddenException();
}
function current(ok: boolean) {
  if (!ok)
    throw new ConflictException("Data sudah berubah. Muat ulang halaman.");
}
function withBadges<T>(
  memberId: string,
  save: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return db.$transaction(async (tx) => {
    const result = await save(tx);
    await awardBadges(tx, memberId);
    return result;
  });
}

const grants = (m: Member) => ({ where: { memberId: m.id } });
async function course(m: Member, id: string) {
  return db.course.findUniqueOrThrow({
    where: { id },
    include: { grants: grants(m) },
  });
}
async function readable(m: Member, id: string) {
  const item = await db.lesson.findUniqueOrThrow({
    where: { id },
    include: { course: { include: { grants: grants(m) } } },
  });
  const c = item.course;
  requireAccess(allowed(m, c));
  if (c.sequential && !editor(m, c)) {
    const earlier = await db.lesson.findMany({
      where: { courseId: c.id, ordinal: { lt: item.ordinal } },
      select: { version: true, reads: { where: { memberId: m.id } } },
    });
    requireAccess(earlier.every((l) => l.version === l.reads[0]?.version));
  }
  return item;
}

function profileOf<T extends Member>(m: T) {
  const { profilePosition, profileDivision, ...member } = m;
  return {
    ...member,
    position:
      profilePosition ??
      (member.position === "SUPER_ADMIN"
        ? "Belum ditetapkan"
        : member.position),
    division: profileDivision ?? member.division,
    operationAdmin: member.position === "SUPER_ADMIN",
  };
}

@Controller()
@UseGuards(Guard)
export class Learning {
  @Get("access/erd")
  erdAccess(@Req() req: AuthRequest) {
    requireAccess(canOpenErd(req));
    return { allowed: true };
  }

  @Get("state")
  async state(@Req() req: AuthRequest) {
    const m = req.member;
    const manage = m.permission === "ADMIN";
    const team =
      m.permission === "EDITOR" && m.division
        ? [{ course: { division: m.division } }]
        : [];
    const courses = await db.course.findMany({
      orderBy: { title: "asc" },
      include: {
        grants: grants(m),
        lessons: {
          orderBy: { ordinal: "asc" },
          select: {
            id: true,
            title: true,
            kind: true,
            version: true,
            reads: { where: { memberId: m.id } },
          },
        },
        projects: {
          where: manage
            ? {}
            : { OR: [...team, ...(m.batch ? [{ batch: m.batch }] : [])] },
          include: {
            work: {
              where: manage
                ? {}
                : {
                    OR: [
                      { memberId: m.id },
                      ...team.map((assignment) => ({ assignment })),
                    ],
                  },
              include: { member: { select: { name: true } } },
            },
          },
        },
      },
    });
    const members = manage
      ? await db.member.findMany({
          include: { reads: { select: { lessonId: true, version: true } } },
          orderBy: { name: "asc" },
        })
      : [];
    const requests = manage
      ? await db.grant.findMany({
          where: { decision: "PENDING" },
          orderBy: { updatedAt: "desc" },
          include: {
            member: { select: { name: true } },
            course: { select: { title: true } },
          },
        })
      : [];
    return {
      badgeCatalog: manage ? await badgeCatalog(courses) : undefined,
      achievements: await achievements(db, m.id),
      me: {
        ...profileOf(m),
        canOpenErd: canOpenErd(req),
      },
      members: members.map(profileOf),
      requests,
      courses: courses.map((c) => {
        const { grants, lessons, projects, ...info } = c;
        const edit = editor(m, c),
          open = allowed(m, c);
        let blocked = false;
        return {
          ...info,
          edit,
          open,
          decision: grants[0]?.decision,
          lessons: !open
            ? []
            : lessons.map(({ reads, ...l }) => {
                const done = reads[0]?.version === l.version,
                  locked = blocked;
                if (!done && c.sequential && !edit) blocked = true;
                return { ...l, done, locked };
              }),
          projects: !open
            ? []
            : projects
                .filter((p) => edit || p.batch === m.batch)
                .map((p) => ({
                  ...p,
                  work: p.work.filter((w) => edit || w.memberId === m.id),
                })),
        };
      }),
    };
  }
  @Get("lesson/:id")
  async lesson(
    @Req() { member: m }: AuthRequest,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    const { course, ...l } = await readable(m, id);
    const revisions =
      course.category === "SOP"
        ? await db.revision.findMany({
            where: { lessonId: id },
            orderBy: { version: "desc" },
          })
        : [];
    return {
      ...l,
      revisions,
      source:
        l.link ??
        (l.kind === "Artikel" ? undefined : "/api/knowledge/file/" + id),
    };
  }
  @Get("file/:id")
  async file(
    @Req() req: AuthRequest,
    @Param("id", ParseUUIDPipe) id: string,
    @Res() res: Response,
  ) {
    await readable(req.member, id);
    const asset = await db.asset.findUniqueOrThrow({ where: { lessonId: id } });
    return sendFile(res, asset.data, asset.mime, req.headers.range);
  }
  @Post("materials")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: {
        fileSize: 16 * 1024 * 1024,
        files: 1,
        fields: 8,
        fieldSize: 210000,
      },
    }),
  )
  async save(
    @Req() { member: m }: AuthRequest,
    @Body() raw: unknown,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const { courseId, lessonId, title, body, link, version } = parse(
      material,
      raw,
    );
    const c = await course(m, courseId);
    requireAccess(editor(m, c));
    if (file && link) throw new BadRequestException("Pilih file atau tautan.");
    return db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Course" WHERE id=${courseId}::uuid FOR UPDATE`;
      const old = lessonId
        ? await tx.lesson.findUniqueOrThrow({
            where: { id: lessonId, courseId },
          })
        : null;
      if (old) current(old.version === version);
      const kind = file
        ? validateFile(file)
        : link
          ? "Tautan"
          : (old?.kind ?? "Artikel");
      if (kind === "Artikel" && !body)
        throw new BadRequestException("Isi artikel diperlukan.");
      const data = {
        title,
        body,
        kind,
        link: file ? null : link || old?.link || null,
      };
      const l = old
        ? await tx.lesson.update({
            where: { id: old.id },
            data: { ...data, version: { increment: 1 } },
          })
        : await tx.lesson.create({
            data: {
              ...data,
              courseId,
              ordinal: 1 + (await tx.lesson.count({ where: { courseId } })),
            },
          });
      if (file || link)
        await tx.asset.deleteMany({ where: { lessonId: l.id } });
      if (file)
        await tx.asset.create({
          data: {
            lessonId: l.id,
            mime: file.mimetype,
            data: new Uint8Array(file.buffer),
          },
        });
      if (c.category === "SOP")
        await tx.revision.create({
          data: {
            lessonId: l.id,
            version: l.version,
            title,
            body,
            author: m.id,
          },
        });
      return { id: l.id };
    });
  }
  @Post("action")
  async update(@Req() { member: m }: AuthRequest, @Body() raw: unknown) {
    const a = parse(action, raw);
    switch (a.op) {
      case "badge":
        admin(m);
        return saveBadge(a);
      case "member":
        admin(m);
        requireAccess(a.memberId !== m.id);
        return db.member.update({
          where: { id: a.memberId },
          data: { permission: a.permission, batch: a.batch },
        });
      case "create": {
        requireAccess(
          m.permission === "ADMIN" ||
            (m.permission === "EDITOR" &&
              !!m.division &&
              m.division === a.division),
        );
        if (a.division)
          await db.course.findUniqueOrThrow({
            where: {
              category_title: { category: "Divisi", title: a.division },
            },
          });
        return db.course.create({
          data: { category: a.category, title: a.title, division: a.division },
        });
      }
      case "complete": {
        const l = await readable(m, a.lessonId);
        current(l.version === a.version);
        const key = { memberId: m.id, lessonId: l.id };
        return withBadges(m.id, (tx) =>
          tx.progress.upsert({
            where: { memberId_lessonId: key },
            create: { ...key, version: l.version },
            update: { version: l.version, completedAt: new Date() },
          }),
        );
      }
      case "request": {
        requireAccess(!allowed(m, await course(m, a.courseId)));
        const key = { memberId: m.id, courseId: a.courseId };
        return db.grant.upsert({
          where: { memberId_courseId: key },
          create: key,
          update: {},
        });
      }
      case "decide": {
        admin(m);
        requireAccess(a.memberId !== m.id);
        const result = await db.grant.updateMany({
          where: {
            courseId: a.courseId,
            memberId: a.memberId,
            decision: "PENDING",
          },
          data: { decision: a.decision, reviewer: m.id },
        });
        current(result.count === 1);
        return result;
      }
      case "sequence":
        requireAccess(editor(m, await course(m, a.courseId)));
        return db.course.update({
          where: { id: a.courseId },
          data: { sequential: a.sequential },
        });
      case "assign": {
        requireAccess(editor(m, await course(m, a.courseId)));
        const key = { courseId: a.courseId, batch: a.batch };
        const details = {
          brief: a.brief,
          due: new Date(a.due + "T23:59:59.999+07:00"),
        };
        return db.assignment.upsert({
          where: { courseId_batch: key },
          create: { ...key, ...details },
          update: details,
        });
      }
      case "submit": {
        const p = await db.assignment.findUniqueOrThrow({
          where: { id: a.assignmentId },
        });
        requireAccess(
          m.batch === p.batch && allowed(m, await course(m, p.courseId)),
        );
        if (p.due < new Date())
          throw new BadRequestException("Batas pengumpulan sudah lewat.");
        const key = { assignmentId: p.id, memberId: m.id };
        return withBadges(m.id, (tx) =>
          tx.submission.upsert({
            where: { memberId_assignmentId: key, grade: null },
            create: { ...key, url: a.url },
            update: { url: a.url, submittedAt: new Date() },
          }),
        );
      }
      case "grade": {
        const p = await db.assignment.findUniqueOrThrow({
          where: { id: a.assignmentId },
        });
        requireAccess(
          m.id !== a.memberId && editor(m, await course(m, p.courseId)),
        );
        return withBadges(a.memberId, async (tx) => {
          const result = await tx.submission.updateMany({
            where: {
              memberId: a.memberId,
              assignmentId: p.id,
              submittedAt: new Date(a.submittedAt),
            },
            data: { grade: a.grade, feedback: a.feedback, reviewer: m.id },
          });
          current(result.count === 1);
          return result;
        });
      }
    }
  }
}
