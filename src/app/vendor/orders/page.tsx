import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate, statusBadgeClasses } from "@/lib/format";
import { updateVendorOrderStatusAction } from "@/app/vendor/actions";

export const dynamic = "force-dynamic";

export default async function VendorOrdersPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });

  if (!vendor) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-3">Orders</h1>
        <p className="text-muted-foreground">No vendor profile found for this account.</p>
      </div>
    );
  }

  const orders = await db.order.findMany({
    where: { vendorId: vendor.id },
    include: { buyer: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage incoming student reservations</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Order</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Buyer</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Total</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3.5 px-5 font-semibold text-slate-900">#{o.id.startsWith("ord_") ? o.id.slice(-6) : o.id.slice(0, 8)}</td>
                <td className="py-3.5 px-5 text-sm text-slate-600">{o.buyer.name}</td>
                <td className="py-3.5 px-5 text-sm text-slate-500 whitespace-nowrap">{formatDate(o.createdAt)}</td>
                <td className="py-3.5 px-5 text-right font-semibold text-slate-900 whitespace-nowrap">
                  {formatPrice(o.totalCents)}
                </td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(o.status)}`}>
                    {o.status}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right">
                  <form action={updateVendorOrderStatusAction} className="inline-flex items-center gap-2">
                    <input type="hidden" name="orderId" value={o.id} />
                    <select
                      name="status"
                      defaultValue={o.status}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs focus:border-campus focus:outline-none"
                    >
                      <option value="RESERVED">Reserved</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-campus px-2.5 py-1 text-xs font-medium text-white hover:bg-campus-dark"
                    >
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                  No orders received yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
