import { getToken, knowledgeApiUrl } from "@/features/auth/session";
import { NextRequest } from "next/server";

async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname.slice("/api/knowledge/".length);
  const post = req.method === "POST";
  if (
    !(
      post ? /^(materials|action)$/ : /^(state|(lesson|file)\/[a-f0-9-]{36})$/
    ).test(path)
  )
    return new Response(null, { status: 404 });
  const token = await getToken();
  if (!token) return new Response(null, { status: 401 });
  const headers = new Headers({ Authorization: "Bearer " + token });
  const range = req.headers.get("range");
  if (range) headers.set("Range", range);
  if (post) {
    const origin =
      process.env.NODE_ENV === "production"
        ? "https://knowledge.temudataku.com"
        : req.nextUrl.protocol + "//" + req.headers.get("host");
    if (req.headers.get("origin") !== origin)
      return new Response(null, { status: 403 });
    const type = req.headers.get("content-type") ?? "";
    if (
      !type.startsWith(
        path === "materials" ? "multipart/form-data;" : "application/json",
      )
    )
      return new Response(null, { status: 415 });
    const len = Number(req.headers.get("content-length"));
    if (!len || len > (path === "materials" ? 17 * 1024 * 1024 : 100000))
      return new Response(null, { status: 413 });
    headers.set("Content-Type", type);
  }
  try {
    const options: RequestInit & { duplex: "half" } = {
      method: req.method,
      headers,
      body: post ? req.body : null,
      duplex: "half",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(60000),
    };
    const result = await fetch(knowledgeApiUrl(path), options);
    const out = new Headers({
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
    for (const name of [
      "content-type",
      "content-range",
      "accept-ranges",
      "content-security-policy",
      "content-length",
    ]) {
      const value = result.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(result.body, { status: result.status, headers: out });
  } catch {
    return Response.json(
      { message: "API Knowledge tidak tersedia." },
      { status: 503 },
    );
  }
}
export { proxy as GET, proxy as POST };
