import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminReportsPage() {
  await requireRole(["ADMIN"]);
  const productsByStatus = await db.product.groupBy({
    by: ["status"],
    _count: { status: true },
  });
  const ordersByStatus = await db.order.groupBy({
    by: ["status"],
    _count: { status: true },
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Platform reports</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card p-6 rounded-xl border border-border">
          <h2 className="text-lg font-bold mb-4">Products by status</h2>
          <ul>
            {productsByStatus.map((r) => (
              <li key={r.status} className="flex justify-between py-2 border-b">
                <span>{r.status}</span>
                <span className="font-medium">{r._count.status}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border">
          <h2 className="text-lg font-bold mb-4">Orders by status</h2>
          <ul>
            {ordersByStatus.map((r) => (
              <li key={r.status} className="flex justify-between py-2 border-b">
                <span>{r.status}</span>
                <span className="font-medium">{r._count.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
