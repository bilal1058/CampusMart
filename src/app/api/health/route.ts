import { db } from "@/lib/db";

export const dynamic = "force-dynamic"; // must not be cached

export async function GET() {
  const ok = await db.$queryRaw`SELECT 1`;
  return Response.json({ status: "ok", database: ok ? "connected" : "disconnected" });
}
