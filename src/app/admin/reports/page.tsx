import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { statusBadgeClasses } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  await requireRole(["ADMIN"]);
  const [productsByStatus, ordersByStatus, vendorsByStatus] = await Promise.all([
    db.product.groupBy({ by: ["status"], _count: { status: true } }),
    db.order.groupBy({ by: ["status"], _count: { status: true } }),
    db.vendor.groupBy({ by: ["status"], _count: { status: true } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Platform reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Breakdown of marketplace activity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Products by status</h2>
          <ul className="divide-y divide-slate-100">
            {productsByStatus.map((r) => (
              <li key={r.status} className="flex items-center justify-between py-3">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(r.status)}`}>
                  {r.status}
                </span>
                <span className="font-bold text-slate-900">{r._count.status.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Orders by status</h2>
          <ul className="divide-y divide-slate-100">
            {ordersByStatus.map((r) => (
              <li key={r.status} className="flex items-center justify-between py-3">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(r.status)}`}>
                  {r.status}
                </span>
                <span className="font-bold text-slate-900">{r._count.status.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Vendors by status</h2>
          <ul className="divide-y divide-slate-100">
            {vendorsByStatus.map((r) => (
              <li key={r.status} className="flex items-center justify-between py-3">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(r.status)}`}>
                  {r.status}
                </span>
                <span className="font-bold text-slate-900">{r._count.status.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
