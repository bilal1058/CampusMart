import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { productSchema } from "@/lib/validations";

export default async function NewProductPage() {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) redirect("/vendor/dashboard");

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Add product</h1>
      <form
        action={async (formData: FormData) => {
          "use server";
          const raw = Object.fromEntries(formData.entries());
          const parsed = productSchema.safeParse(raw);
          if (!parsed.success) return { error: parsed.error.flatten().fieldErrors };
          const { title, description, priceCents, stock, categoryId, status } = parsed.data;
          await db.product.create({
            data: {
              title,
              description,
              priceCents,
              stock,
              status,
              categoryId: categoryId || undefined,
              vendorId: vendor.id,
            },
          });
          redirect("/vendor/products");
        }}
      >
        <div className="rounded-xl border border-border p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input name="title" required className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea name="description" rows={3} className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price (Rs.)</label>
              <input name="priceCents" type="number" required className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Stock</label>
              <input name="stock" type="number" required className="w-full border border-input rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select name="status" className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-background">
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>
          <button type="submit" className="bg-campus text-white px-6 py-3 rounded-lg font-medium">Create product</button>
        </div>
      </form>
    </div>
  );
}
