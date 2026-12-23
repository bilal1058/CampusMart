"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { registerSchema, loginSchema } from "@/lib/validations";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, isInternalPath } from "@/lib/auth";

export type AuthActionState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
} | undefined;

async function makeSession(user: { id: string; email: string; name: string; role: string }) {
  const payload = Buffer.from(
    JSON.stringify({ sub: user.id, email: user.email, name: user.name, role: user.role })
  ).toString("base64url");
  const cookieStore = await cookies();
  const isHttps = process.env.BASE_URL?.startsWith("https://") ?? false;
  cookieStore.set(SESSION_COOKIE, payload, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && isHttps,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "campus-shop";
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
    role: String(formData.get("role") ?? "BUYER"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const { name, email, password, role } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await db.user.create({
    data: { email, name, passwordHash, role },
  });

  if (role === "VENDOR") {
    const baseSlug = slugify(`${name}-shop`);
    const uniqueSlug = `${baseSlug}-${user.id.slice(-5)}`;
    await db.vendor.create({
      data: {
        ownerId: user.id,
        slug: uniqueSlug,
        name: `${name}'s Shop`,
        description: "Student-run campus shop on CampusMart.",
        status: "PENDING",
      },
    });
  }

  await makeSession({ id: user.id, email: user.email, name: user.name, role: user.role });

  const next = formData.get("next") as string | null;
  if (isInternalPath(next) && next !== "/login" && next !== "/register") {
    redirect(next);
  }
  redirect(role === "VENDOR" ? "/vendor/dashboard" : "/account");
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const raw = {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: "Please enter a valid email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return { error: "Invalid email or password." };
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid email or password." };
  }

  await makeSession({ id: user.id, email: user.email, name: user.name, role: user.role });

  const next = formData.get("next") as string | null;
  if (isInternalPath(next) && next !== "/login" && next !== "/register" && next !== "/") {
    redirect(next);
  }
  if (user.role === "ADMIN") redirect("/admin");
  if (user.role === "VENDOR") redirect("/vendor/dashboard");
  redirect("/account");
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  redirect("/");
}
