import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "campusmart_session";

export interface Session {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export function isInternalPath(path: string | null | undefined): path is string {
  return Boolean(path && path.startsWith("/") && !path.startsWith("//") && !path.includes("://"));
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
    if (!payload?.sub || !payload?.email || !payload?.role) return null;
    return {
      userId: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name || payload.email),
      role: String(payload.role),
    };
  } catch {
    return null;
  }
}

export async function requireRole(allowed: string[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!allowed.includes(session.role)) redirect("/");
  return session;
}

export async function requireOwnerOrAdmin(resourceOwnerId: string): Promise<Session> {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  if (session.role === "ADMIN") return session;
  if (session.userId !== resourceOwnerId) redirect("/");
  return session;
}
