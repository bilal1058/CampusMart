import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { Users, Store, Package, ShoppingCart, Clock, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireRole(["ADMIN"]);
  const [users, vendors, pendingVendors, products, orders] = await Promise.all([
    db.user.count(),
    db.vendor.count(),
    db.vendor.count({ where: { status: "PENDING" } }),
    db.product.count(),
    db.order.count(),
  ]);

  const cards = [
    { label: "Total Users", value: users, icon: Users, color: "text-campus bg-campus/10" },
    { label: "Vendors", value: vendors, icon: Store, color: "text-emerald-700 bg-emerald-50" },
    { label: "Products", value: products, icon: Package, color: "text-sky-700 bg-sky-50" },
    { label: "Orders", value: orders, icon: ShoppingCart, color: "text-amber-700 bg-amber-50" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform health and moderation controls</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">{c.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900">{c.value.toLocaleString("en-US")}</p>
            </div>
          );
        })}
      </div>

      {pendingVendors > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-amber-600" />
            <p className="text-sm text-amber-900">
              <strong>{pendingVendors}</strong> vendor {pendingVendors === 1 ? "shop is" : "shops are"} waiting for approval.
            </p>
          </div>
          <Link
            href="/admin/vendors"
            className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            Review vendors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
