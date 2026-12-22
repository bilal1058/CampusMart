import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function VendorOrdersPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) return <div className="max-w-4xl"><h1 className="text-3xl font-bold mb-6">Orders</h1><p className="text-muted-foreground">No vendor profile.</p></div>;

  const orders = await db.order.findMany({
    where: { vendorId: vendor.id },
    include: { buyer: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Orders</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-sm font-medium text-muted-foreground">Order</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Buyer</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground text-right">Total</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0">
                <td className="py-4">#{o.id.slice(0, 8)}</td>
                <td className="py-4 text-muted-foreground">{o.buyer.name}</td>
                <td className="py-4 text-right font-medium">Rs. {(o.totalCents / 100).toFixed(2)}</td>
                <td className="py-4">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
