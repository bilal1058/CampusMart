import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate, statusBadgeClasses } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  const orders = await db.order.findMany({
    where: { buyerId: session.userId },
    include: { items: { include: { product: { select: { title: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My orders</h1>
        <p className="text-sm text-muted-foreground mt-1">{orders.length} orders found</p>
      </div>

      {orders.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Order</th>
                <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Items</th>
                <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-4 px-5">
                    <Link
                      href={`/account/orders/${o.id}`}
                      className="font-semibold text-campus hover:underline"
                    >
                      #{o.id.startsWith("ord_") ? o.id.slice(-6) : o.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="py-4 px-5 text-sm text-slate-600 max-w-xs truncate">
                    {o.items.map((i) => i.product.title).join(", ") || "—"}
                  </td>
                  <td className="py-4 px-5 text-sm text-slate-500 whitespace-nowrap">
                    {formatDate(o.createdAt)}
                  </td>
                  <td className="py-4 px-5">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(o.status)}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {formatPrice(o.totalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-muted-foreground mb-4">You haven&apos;t reserved any items yet.</p>
          <Link
            href="/products"
            className="inline-flex rounded-xl bg-campus px-5 py-2.5 text-sm font-medium text-white hover:bg-campus-dark"
          >
            Browse Catalogue
          </Link>
        </div>
      )}
    </div>
  );
}
