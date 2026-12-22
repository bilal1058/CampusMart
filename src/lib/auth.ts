import { cookies } from "next/headers";

const SESSION_COOKIE = "campusmart_session";

export interface Session {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
    return {
      userId: payload.sub,
      email: payload.email,
      name: payload.name,
      role: String(payload.role),
    };
  } catch {
    return null;
  }
}

export async function requireRole(allowed: string[]) {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  if (!allowed.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}

export async function requireOwnerOrAdmin(resourceOwnerId: string) {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  if (session.role === "ADMIN") return session;
  if (session.userId !== resourceOwnerId) throw new Error("FORBIDDEN");
  return session;
}
