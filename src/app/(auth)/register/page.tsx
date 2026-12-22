import { registerAction } from "../actions";

export default function RegisterPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
  const next = (searchParams.next as string) || "/";

  return (
    <div className="rounded-xl border border-border p-8 shadow-sm">
      <h2 className="text-2xl font-bold mb-6">Register</h2>
      <form action={registerAction} noValidate>
        <input type="hidden" name="next" value={next} />
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full name</label>
            <input
              name="name"
              required
              className="w-full border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-campus"
            />
          </div>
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
              minLength={8}
              className="w-full border border-input rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-campus"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">I am a</label>
            <select name="role" className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-campus">
              <option value="BUYER">Buyer</option>
              <option value="VENDOR">Vendor</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-campus text-white px-6 py-3 rounded-lg font-medium"
          >
            Create account
          </button>
        </div>
      </form>
      <p className="mt-6 text-sm text-center text-muted-foreground">
        Already have an account?{" "}
        <a href={`/login?next=${encodeURIComponent(next)}`} className="text-campus hover:underline">
          Log in
        </a>
      </p>
    </div>
  );
}
