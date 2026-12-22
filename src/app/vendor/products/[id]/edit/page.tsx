import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { productSchema } from "@/lib/validations";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const { id } = await params;
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) redirect("/vendor/dashboard");

  const product = await db.product.findUnique({ where: { id } });
  if (!product || product.vendorId !== vendor.id) redirect("/vendor/products");

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Edit product</h1>
      <form
        action={async (formData: FormData) => {
          "use server";
          const raw = Object.fromEntries(formData.entries());
          const parsed = productSchema.safeParse(raw);
          if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };
          const { title, description, priceCents, stock, categoryId, status } = parsed.data;
          await db.product.update({
            where: { id },
            data: { title, description, priceCents, stock, status, categoryId: categoryId || undefined },
          });
          redirect("/vendor/products");
        }}
      >
        <div className="rounded-xl border border-border p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input name="title" defaultValue={product.title} required className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea name="description" defaultValue={product.description || ""} rows={3} className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price (Rs.)</label>
              <input name="priceCents" type="number" defaultValue={product.priceCents} required className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock</label>
              <input name="stock" type="number" defaultValue={product.stock} required className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select name="status" className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background">
              <option value="DRAFT" default={product.status === "DRAFT"}>Draft</option>
              <option value="PUBLISHED" default={product.status === "PUBLISHED"}>Published</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="flex-1 bg-campus text-white px-6 py-3 rounded-lg font-medium">Save</button>
            <button type="button" onClick={() => window.location.href="/vendor/products"} className="flex-1 border border-input rounded-lg px-6 py-3 text-sm hover:bg-muted">Cancel</button>
          </div>
        </div>
      </form>
    </div>
  );
}
