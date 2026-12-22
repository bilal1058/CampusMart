export default function LoginPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const next = (searchParams.next as string) || "/";

  return (
    <div className="rounded-xl border border-border p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-6">Log in</h2>
      <form action={loginAction} noValidate>
        <input type="hidden" name="next" value={next} />
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              name="email"
              type="email"
              required
              className="w-full border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-campus"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              name="password"
              type="password"
              required
              className="w-full border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-campus"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-campus text-white px-6 py-3 rounded-lg font-medium"
          >
            Log in
          </button>
        </div>
      </form>
      <p className="mt-6 text-sm text-center text-muted-foreground">
        Don't have an account?{" "}
        <a href={`/register?next=${encodeURIComponent(next)}`} className="text-campus hover:underline">
          Register
        </a>
      </p>
    </div>
  );
}

import { loginAction } from "../actions";
