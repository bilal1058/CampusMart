import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatDate, statusBadgeClasses } from "@/lib/format";
import { Package, CheckCircle2, ShoppingCart, PlusCircle, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorDashboardPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });

  if (!vendor) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Vendor dashboard</h1>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-800">
          <p className="font-semibold">No vendor shop attached to this account.</p>
          <p className="text-sm mt-1">
            Sign in with a vendor account (e.g. <code>vendor6@campusmart.edu</code>) or register as a Vendor to manage listings.
          </p>
        </div>
      </div>
    );
  }

  const [products, orders] = await Promise.all([
    db.product.findMany({ where: { vendorId: vendor.id } }),
    db.order.findMany({
      where: { vendorId: vendor.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { buyer: { select: { name: true } } },
    }),
  ]);

  const publishedCount = products.filter((p) => p.status === "PUBLISHED").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-bold text-slate-900">{vendor.name}</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(vendor.status)}`}>
              {vendor.status}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{vendor.description || "Student campus shop"}</p>
        </div>

        <Link
          href="/vendor/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-campus px-5 py-2.5 text-sm font-semibold text-white hover:bg-campus-dark transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add product
        </Link>
      </div>

      {vendor.status === "PENDING" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Clock className="h-5 w-5 shrink-0 mt-0.5" />
          <p>
            Your vendor shop is <strong>pending admin approval</strong>. You can prepare products now, and they will appear in the catalogue once approved.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Total products</span>
            <Package className="h-5 w-5 text-campus" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{products.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Published</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-bold text-emerald-700">{publishedCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Recent orders</span>
            <ShoppingCart className="h-5 w-5 text-sky-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{orders.length}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Recent orders</h2>
          <Link href="/vendor/orders" className="text-sm font-semibold text-campus hover:underline">
            Manage all orders
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Order</th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Buyer</th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Date</th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
                <th className="py-3 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3.5 px-5 font-semibold text-slate-900">#{o.id.startsWith("ord_") ? o.id.slice(-6) : o.id.slice(0, 8)}</td>
                  <td className="py-3.5 px-5 text-sm text-slate-600">{o.buyer?.name || "Buyer"}</td>
                  <td className="py-3.5 px-5 text-sm text-slate-500">{formatDate(o.createdAt)}</td>
                  <td className="py-3.5 px-5">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(o.status)}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right font-semibold text-slate-900">
                    {formatPrice(o.totalCents)}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-muted-foreground">
                    No orders received yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
