import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole(["ADMIN"]);
  return (
    <div className="max-w-5xl mx-auto p-8">
      <nav className="flex gap-4 mb-8 border-b border-border pb-4">
        <a href="/admin" className="text-sm font-medium text-campus">Overview</a>
        <a href="/admin/vendors" className="text-sm font-medium text-muted-foreground hover:text-foreground">Vendors</a>
        <a href="/admin/reports" className="text-sm font-medium text-muted-foreground hover:text-foreground">Reports</a>
      </nav>
      {children}
    </div>
  );
}
