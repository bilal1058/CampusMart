import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminPage() {
  await requireRole(["ADMIN"]);
  const [users, vendors, products, orders] = await Promise.all([
    db.user.count(),
    db.vendor.count(),
    db.product.count(),
    db.order.count(),
  ]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Admin overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[users, vendors, products, orders].map((n, i) => (
          <div key={i} className="bg-card p-6 rounded-xl border border-border">
            <p className="text-sm text-muted-foreground">{["Users", "Vendors", "Products", "Orders"][i]}</p>
            <p className="text-3xl font-bold">{n}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
