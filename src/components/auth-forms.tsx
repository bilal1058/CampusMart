"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/app/(auth)/actions";
import { Eye, EyeOff, Loader2, AlertCircle, ShoppingBag } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Buyer", email: "buyer1@campusmart.edu", pass: "buyer123", desc: "Browse, wishlist & reserve" },
  { label: "Vendor", email: "vendor6@campusmart.edu", pass: "vendor123", desc: "Manage shop & orders" },
  { label: "Admin", email: "admin@campusmart.edu", pass: "admin123", desc: "Moderate platform" },
];

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, undefined);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-campus text-white mb-3 shadow-sm">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="text-sm text-muted-foreground mt-1">Sign in to your CampusMart account</p>
      </div>

      {state?.error && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@campusmart.edu"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20 transition-all"
          />
          {state?.fieldErrors?.email && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPass ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {state?.fieldErrors?.password && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.password[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-campus px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-campus-dark disabled:opacity-60 transition-colors"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      {/* Quick-fill demo credentials */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <p className="text-xs font-medium text-slate-500 mb-2.5 text-center">
          Quick-fill demo account
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.label}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.pass);
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-center hover:border-campus/50 hover:bg-campus/5 transition-colors"
              title={`${acc.email} / ${acc.pass}`}
            >
              <span className="block text-xs font-semibold text-slate-800">{acc.label}</span>
              <span className="block text-[10px] text-slate-500 truncate mt-0.5">{acc.desc.split(",")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-center text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href={`/register?next=${encodeURIComponent(next)}`}
          className="font-medium text-campus hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction, isPending] = useActionState(registerAction, undefined);
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-campus text-white mb-3 shadow-sm">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
        <p className="text-sm text-muted-foreground mt-1">Join the CampusMart student marketplace</p>
      </div>

      {state?.error && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <div>
          <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1.5">
            Full name
          </label>
          <input
            id="reg-name"
            name="name"
            required
            placeholder="Ayesha Khan"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20 transition-all"
          />
          {state?.fieldErrors?.name && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email address
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            placeholder="you@campusmart.edu"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20 transition-all"
          />
          {state?.fieldErrors?.email && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.email[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1.5">
            Password (min 8 characters)
          </label>
          <div className="relative">
            <input
              id="reg-password"
              name="password"
              type={showPass ? "text" : "password"}
              required
              minLength={8}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showPass ? "Hide password" : "Show password"}
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {state?.fieldErrors?.password && (
            <p className="mt-1 text-xs text-rose-600">{state.fieldErrors.password[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-role" className="block text-sm font-medium text-slate-700 mb-1.5">
            I want to join as a
          </label>
          <select
            id="reg-role"
            name="role"
            defaultValue="BUYER"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
          >
            <option value="BUYER">Buyer — Browse &amp; reserve products</option>
            <option value="VENDOR">Vendor — Sell products on campus</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-campus px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-campus-dark disabled:opacity-60 transition-colors"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="font-medium text-campus hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
