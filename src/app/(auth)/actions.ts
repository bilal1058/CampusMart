"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { cookies } from "next/headers";
import { registerSchema } from "@/lib/validations";
import { redirect } from "next/navigation";

const SESSION_COOKIE = "campusmart_session";

function makeSession(user: { id: string; email: string; name: string; role: string }) {
  const payload = Buffer.from(
    JSON.stringify({ sub: user.id, email: user.email, name: user.name, role: user.role })
  ).toString("base64url");
  cookies().set(SESSION_COOKIE, payload, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function registerAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }
  const { name, email, password, role } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { error: { _form: ["An account with this email already exists"] } };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await db.user.create({
    data: { email, name, passwordHash, role },
  });

  makeSession({ id: user.id, email: user.email, name: user.name, role: user.role });

  const next = formData.get("next") as string | null;
  redirect(next && next.startsWith("/") ? next : "/");
}

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: { _form: ["Email and password are required"] } };
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    return { error: { _form: ["Invalid email or password"] } };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { error: { _form: ["Invalid email or password"] } };
  }

  makeSession({ id: user.id, email: user.email, name: user.name, role: user.role });

  const next = formData.get("next") as string | null;
  redirect(next && next.startsWith("/") ? next : "/");
}

export async function logoutAction() {
  cookies().set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  redirect("/");
}

export type { z };
