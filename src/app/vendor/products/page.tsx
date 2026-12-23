import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, statusBadgeClasses } from "@/lib/format";
import { deleteVendorProductAction } from "@/app/vendor/actions";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorProductsPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });

  if (!vendor) {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-3">Products</h1>
        <p className="text-muted-foreground">No vendor profile found for this account.</p>
      </div>
    );
  }

  const products = await db.product.findMany({
    where: { vendorId: vendor.id },
    include: { images: { take: 1, orderBy: { position: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-muted-foreground mt-1">{products.length} listings in your shop</p>
        </div>
        <Link
          href="/vendor/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-campus px-5 py-2.5 text-sm font-semibold text-white hover:bg-campus-dark transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add product
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Product</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Price</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Stock</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 shrink-0 rounded-lg bg-slate-100 overflow-hidden">
                      {p.images[0]?.url && (
                        <img
                          src={p.images[0].url}
                          alt={p.title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <Link
                      href={`/products/${p.id}`}
                      className="font-semibold text-slate-900 hover:text-campus"
                    >
                      {p.title}
                    </Link>
                  </div>
                </td>
                <td className="py-3.5 px-5 text-right font-semibold text-slate-900 whitespace-nowrap">
                  {formatPrice(p.priceCents)}
                </td>
                <td className="py-3.5 px-5 text-center text-sm text-slate-700">{p.stock}</td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(p.status)}`}>
                    {p.status}
                  </span>
                </td>
                <td className="py-3.5 px-5">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/vendor/products/${p.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Link>
                    <form action={deleteVendorProductAction.bind(null, p.id)}>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        title="Delete or archive product"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                  No products yet. Click &ldquo;Add product&rdquo; to create your first listing.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
