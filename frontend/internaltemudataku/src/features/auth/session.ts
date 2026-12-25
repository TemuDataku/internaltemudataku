import { cookies } from "next/headers";

const cookieName = process.env.NODE_ENV === "production" ? "__Host-knowledge" : "knowledge-dev";

export function operation(path: "/login" | "/me", options: RequestInit) {
  return fetch(`https://operation.temudataku.com/api/auth${path}`, {
    ...options,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
}

export async function getToken() {
  const value = (await cookies()).get(cookieName)?.value;
  return value && /^[\w.-]+$/.test(value) ? value : undefined;
}

export function knowledgeApiUrl(path: string) {
  const port = Number(
    process.env.KNOWLEDGE_API_PORT ?? (process.env.NODE_ENV === "production" ? 3220 : 3210),
  );
  if (!Number.isInteger(port) || port < 1024 || port > 65535)
    throw new Error("Port API tidak valid");
  return `http://127.0.0.1:${port}/${path}`;
}

export async function erdSession() {
  const token = await getToken();
  if (!token) return 401;
  try {
    const res = await fetch(knowledgeApiUrl("access/erd"), {
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 401 || res.status === 403) return res.status;
    if (res.ok && (await res.json()).allowed === true) return 200;
  } catch {
    // Deny access if the permission check is unavailable.
  }
  return 503;
}

export function erdError(status: number) {
  return Response.json(
    {
      error:
        status === 401
          ? "Login diperlukan"
          : status === 403
            ? "Akses ERD terbatas untuk Full Stack Developer dan Super Admin."
            : "Akses ERD belum bisa diperiksa.",
    },
    {
      status,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}

export async function session() {
  const token = await getToken();
  if (!token) return 401;
  try {
    const response = await operation("/me", {
      headers: { Cookie: `crm_access_token=${token}` },
    });
    if ([401, 403].includes(response.status)) return 401;
    if (response.ok) {
      const user = await response.json();
      if (user.id) return 200;
    }
  } catch {
    // Fail closed when Operation cannot verify the session.
  }
  return 503;
}

export async function setSession(token: string) {
  (await cookies()).set(cookieName, token, {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: token ? 8 * 3600 : 0,
  });
}
