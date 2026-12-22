import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function OrdersPage() {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  const orders = await db.order.findMany({
    where: { buyerId: session.userId },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">My orders</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-sm font-medium text-muted-foreground">Order</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Date</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Status</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0">
                <td className="py-4">
                  <a href={`/account/orders/${o.id}`} className="font-semibold hover:underline">
                    #{o.id.slice(0, 8)}
                  </a>
                </td>
                <td className="py-4 text-muted-foreground">
                  {new Date(o.createdAt).toLocaleDateString()}
                </td>
                <td className="py-4">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${statusColor(o.status)}`}>
                    {o.status}
                  </span>
                </td>
                <td className="py-4 text-right font-medium">Rs. {(o.totalCents / 100).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {orders.length === 0 && <p className="mt-8 text-muted-foreground">No orders yet.</p>}
    </div>
  );
}

function statusColor(status: string) {
  switch (status) {
    case "RESERVED": return "bg-blue-50 text-blue-700";
    case "CONFIRMED": return "bg-purple-50 text-purple-700";
    case "COMPLETED": return "bg-green-50 text-green-700";
    case "CANCELLED": return "bg-red-50 text-red-700";
    default: return "bg-muted text-muted-foreground";
  }
}
