import { erdError, erdSession } from "@/features/auth/session";
import { NextResponse } from "next/server";
import { fetchLiveSchema } from "@/lib/erd/fetch-schema";

// Never cache this route -- every hit re-fetches schema.prisma from GitHub.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const status = await erdSession();
  if (status !== 200) return erdError(status);
  const result = await fetchLiveSchema();
  // Always 200: the endpoint successfully returned data either way. Callers
  // should check `source`/`error` in the body to know if it's live or a
  // fallback snapshot, rather than treating a degraded response as a failed request.
  return NextResponse.json(result, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
