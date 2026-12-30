import type { Material } from "../learning/materials";
type Member = {
  id: string;
  name: string;
  position: string;
  division: string | null;
  permission: "ADMIN" | "EDITOR" | "PARTICIPANT";
  batch: string | null;
};
type Step = {
  id: string;
  version: number;
  title: string;
  done: boolean;
  locked: boolean;
  kind: Material["kind"];
};
export type Lesson = Material & {
  id: string;
  version: number;
  link: string | null;
  revisions: { version: number; title: string; body: string }[];
};
export type Course = {
  id: string;
  title: string;
  category: string;
  division: string | null;
  edit: boolean;
  open: boolean;
  decision?: string;
  sequential: boolean;
  lessons: Step[];
  projects: {
    id: string;
    batch: string;
    brief: string;
    due: string;
    work: {
      memberId: string;
      member: { name: string };
      url: string;
      submittedAt: string;
      grade: number | null;
      feedback: string | null;
    }[];
  }[];
};
export type BadgeDefinition = {
  code: string;
  name: string;
  description: string;
  rule: "PATH" | "SCORE" | "ONTIME" | "CLASSES";
  courseId: string | null;
  icon: string;
  target: number | null;
  active: boolean;
  version: number;
  _count: { awards: number };
};
export type BadgeCatalog = {
  icons: Record<string, string>;
  paths: string[];
  definitions: BadgeDefinition[];
};
export type AchievementReport = {
  exempt: boolean;
  badges: (Pick<BadgeDefinition, "code" | "name" | "description" | "icon" | "rule" | "target"> & {
    course: Pick<Course, "category" | "id" | "title"> | null;
    count: number;
    goal: number;
    earnedAt: string | null;
  })[];
  completed: { id: string; category: string; title: string; completedAt: string }[];
  projects: {
    assignmentId: string;
    title: string;
    batch: string;
    url: string;
    submittedAt: string;
    grade: number | null;
    feedback: string | null;
  }[];
};

export type State = {
  badgeCatalog?: BadgeCatalog;
  achievements: AchievementReport;
  me: Member & { canOpenErd: boolean };
  members: (Member & {
    operationAdmin: boolean;
    reads: { lessonId: string; version: number }[];
  })[];
  courses: Course[];
  requests: {
    courseId: string;
    memberId: string;
    member: { name: string };
    course: { title: string };
  }[];
};
export type Save = (
  data: FormData | Record<string, unknown>,
  onSaved?: () => void,
) => Promise<void>;
export async function api<T>(path: string, data?: Parameters<Save>[0]): Promise<T> {
  const response = await fetch(
    "/api/knowledge/" + path,
    data instanceof FormData
      ? { method: "POST", body: data }
      : data
        ? {
            method: "POST",
            body: JSON.stringify(data),
            headers: { "Content-Type": "application/json" },
          }
        : { cache: "no-store" },
  );
  if (response.status === 401) location.reload();
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw Error(
      response.status === 403
        ? "Akses ditolak."
        : response.status === 413
          ? "Ukuran file melebihi 16 MB."
          : detail?.message || "Permintaan gagal. Muat ulang dan coba lagi.",
    );
  }
  return response.json();
}
export const field = (f: FormData, key: string) => String(f.get(key) ?? "").trim();
