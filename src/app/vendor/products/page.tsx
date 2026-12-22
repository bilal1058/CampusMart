import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function VendorProductsPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) return <div className="max-w-4xl"><h1 className="text-3xl font-bold mb-6">Products</h1><p className="text-muted-foreground">No vendor profile.</p></div>;

  const products = await db.product.findMany({ where: { vendorId: vendor.id }, orderBy: { createdAt: "desc" } });

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-end mb-6">
        <h1 className="text-3xl font-bold">Products</h1>
        <a href="/vendor/products/new" className="bg-campus text-white px-6 py-3 rounded-lg font-medium">Add product</a>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-sm font-medium text-muted-foreground">Product</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground text-right">Price</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Stock</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Status</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="py-4 font-medium">{p.title}</td>
                <td className="py-4 text-right font-medium">Rs. {(p.priceCents / 100).toFixed(2)}</td>
                <td className="py-4 text-center">{p.stock}</td>
                <td className="py-4">
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${p.status === "PUBLISHED" ? "bg-green-50 text-green-700" : "bg-muted text-muted-foreground"}`}>
                    {p.status}
                  </span>
                </td>
                <td className="py-4 text-right">
                  <a href={`/vendor/products/${p.id}/edit`} className="text-sm text-campus hover:underline mr-3">Edit</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
