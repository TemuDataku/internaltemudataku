import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ServiceUnavailableException,
  HttpException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaClient, Member, Course } from "@prisma/client";
import Redis from "ioredis";
import { z } from "zod";
import type { Request } from "express";

export const db = new PrismaClient();
export type AuthRequest = Request & { member: Member; operationRole: string };
const identity = z.object({
  id: z.uuid(),
  name: z.string(),
  role: z.string(),
  position: z.string().trim().nullish(),
  division: z.string().trim().nullish(),
  customRole: z.object({ name: z.string() }).nullish(),
});
const titles: Record<string, string> = {
  GRAPHIC_DESIGNER: "Graphic Designer",
  CONTENT_WRITER: "Content Writer",
  SOCIAL_MEDIA_SPECIALIST: "Social Media Specialist",
  DIGITAL_MARKETING: "Digital Marketing",
  CREATIVE_MEDIA_LEAD: "Creative Media Lead",
  FULLSTACK_DEVELOPER: "Full Stack Developer",
  UI_UX_DESIGNER: "UI/UX Designer",
  LEARNING_DESIGNER: "Learning Designer",
  CURRICULUM_DEVELOPER: "Curriculum Developer",
  CLASS_MANAGER: "Class and Community Manager",
};

@Injectable()
export class Operation {
  async verify(token: string) {
    try {
      const response = await fetch(
        "https://operation.temudataku.com/api/auth/me",
        {
          headers: { Cookie: "crm_access_token=" + token },
          redirect: "error",
          signal: AbortSignal.timeout(8000),
        },
      );
      if ([401, 403].includes(response.status)) return null;
      if (!response.ok) throw Error();
      return identity.parse(await response.json());
    } catch {
      throw new ServiceUnavailableException(
        "Operation belum bisa memeriksa sesi.",
      );
    }
  }
}

@Injectable()
export class Guard implements CanActivate {
  private redis = new Redis(process.env.REDIS_URL!, {
    maxRetriesPerRequest: 1,
  });
  constructor(private operation: Operation) {}
  onModuleDestroy() {
    this.redis.disconnect();
  }
  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const token = req.headers.authorization?.match(/^Bearer ([\w.-]+)$/)?.[1];
    if (!token) throw new UnauthorizedException();
    const user = await this.operation.verify(token);
    if (!user) throw new UnauthorizedException();
    const key = "knowledge:" + user.id + ":" + Math.floor(Date.now() / 60000);
    const hits = await this.redis.incr(key);
    if (hits === 1) await this.redis.expire(key, 90);
    if (hits > 180) throw new HttpException("Coba lagi sebentar.", 429);
    const position =
      user.role === "CUSTOM"
        ? (user.customRole?.name ?? "Belum dipetakan")
        : (titles[user.role] ?? user.role);
    const path = await db.course.findFirst({
      where: {
        category: "Posisi",
        // Nama role kustom tidak memberikan akses ke jalur manajemen.
        NOT: { division: "Management" },
        title: { equals: position, mode: "insensitive" },
      },
    });
    const division =
      user.role === "CREATIVE_MEDIA_LEAD"
        ? "Creative Media"
        : (path?.division ?? null);
    const profile = {
      name: user.name,
      position,
      division,
      profilePosition: user.position || null,
      profileDivision: user.division || null,
    };
    const member = await db.member.upsert({
      where: { id: user.id },
      create: { id: user.id, ...profile },
      update: profile,
    });
    req.operationRole = user.role;
    req.member =
      user.role === "SUPER_ADMIN" ? { ...member, permission: "ADMIN" } : member;
    return true;
  }
}
export function canOpenErd({ member, operationRole }: AuthRequest) {
  return (
    member.permission === "ADMIN" || operationRole === "FULLSTACK_DEVELOPER"
  );
}

export function admin(m: Member) {
  if (m.permission !== "ADMIN") throw new ForbiddenException();
}
export function editor(m: Member, c: Course) {
  return (
    m.permission === "ADMIN" ||
    (m.permission === "EDITOR" && !!m.division && m.division === c.division)
  );
}
export function allowed(
  m: Member,
  c: Course & { grants: { decision: string }[] },
) {
  return (
    !c.division ||
    c.division === m.division ||
    editor(m, c) ||
    c.grants.some((g) => g.decision === "APPROVED")
  );
}
