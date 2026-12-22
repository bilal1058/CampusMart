import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function VendorDashboardPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });

  if (!vendor) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-3xl font-bold mb-6">Vendor dashboard</h1>
        <div className="bg-red-50 border border-red-100 p-6 rounded-xl">
          <p>Your vendor profile is pending approval. You will be able to list products once an admin approves your account.</p>
        </div>
      </div>
    );
  }

  const products = await db.product.findMany({ where: { vendorId: vendor.id } });
  const orders = await db.order.findMany({ where: { vendorId: vendor.id }, take: 10 });

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Vendor dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card p-6 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">Products</p>
          <p className="text-3xl font-bold">{products.length}</p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">Published</p>
          <p className="text-3xl font-bold text-green-700">{products.filter((p) => p.status === "PUBLISHED").length}</p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">Recent orders</p>
          <p className="text-3xl font-bold">{orders.length}</p>
        </div>
      </div>
      <h2 className="text-xl font-bold mb-4">Recent orders</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-sm font-medium text-muted-foreground">Order</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Buyer</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Total</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0">
                <td className="py-4">#{o.id.slice(0, 8)}</td>
                <td className="py-4 text-muted-foreground">{o.buyer?.name || "Buyer"}</td>
                <td className="py-4 font-medium">Rs. {(o.totalCents / 100).toFixed(2)}</td>
                <td className="py-4">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
