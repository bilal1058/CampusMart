import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["ADMIN"]);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <nav className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
          <Link
            href="/admin"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-campus/10 hover:text-campus transition-colors"
          >
            Overview
          </Link>
          <Link
            href="/admin/vendors"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-campus/10 hover:text-campus transition-colors"
          >
            Vendors
          </Link>
          <Link
            href="/admin/reports"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-campus/10 hover:text-campus transition-colors"
          >
            Reports
          </Link>
        </nav>
        {children}
      </main>
      <Footer />
    </div>
  );
}
