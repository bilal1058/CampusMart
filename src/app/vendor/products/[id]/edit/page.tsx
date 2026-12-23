import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { updateVendorProductAction } from "@/app/vendor/actions";
import { capitalize } from "@/lib/format";

export const dynamic = "force-dynamic";

const IMAGE_PRESETS = [
  { label: "Textbook", url: "/images/products/calculus-textbook.jpg" },
  { label: "Headphones", url: "/images/products/headphones.jpg" },
  { label: "Wireless Mouse", url: "/images/products/wireless-mouse.jpg" },
  { label: "Laptop Stand", url: "/images/products/laptop-stand.jpg" },
  { label: "Notebook Set", url: "/images/products/notebook-set.jpg" },
  { label: "Desk Lamp", url: "/images/products/desk-lamp.jpg" },
  { label: "Hoodie", url: "/images/products/hoodie.jpg" },
  { label: "Cap", url: "/images/products/cap.jpg" },
  { label: "Water Bottle", url: "/images/products/water-bottle.jpg" },
  { label: "Snack Pack", url: "/images/products/snack-pack.jpg" },
];

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const { id } = await params;
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor && session.role !== "ADMIN") redirect("/vendor/dashboard");

  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { images: { take: 1, orderBy: { position: "asc" } } },
    }),
    db.category.findMany({ where: { parentId: null }, orderBy: { name: "asc" } }),
  ]);

  if (!product || (session.role !== "ADMIN" && product.vendorId !== vendor?.id)) {
    redirect("/vendor/products");
  }

  const updateAction = updateVendorProductAction.bind(null, product.id);
  const currentImg = product.images[0]?.url || IMAGE_PRESETS[0].url;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Edit product</h1>
        <p className="text-sm text-muted-foreground mt-1">{product.title}</p>
      </div>

      <form
        action={updateAction}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Product title</label>
          <input
            name="title"
            defaultValue={product.title}
            required
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea
            name="description"
            defaultValue={product.description || ""}
            rows={3}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Price (Rs.)</label>
            <input
              name="priceRs"
              type="number"
              min="0"
              step="1"
              defaultValue={Math.round(product.priceCents / 100)}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Stock quantity</label>
            <input
              name="stock"
              type="number"
              min="0"
              defaultValue={product.stock}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
            <select
              name="categoryId"
              defaultValue={product.categoryId || ""}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none"
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {capitalize(c.name)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
            <select
              name="status"
              defaultValue={product.status}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none"
            >
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Product photo</label>
          <select
            name="imageUrl"
            defaultValue={currentImg}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-campus focus:outline-none"
          >
            {IMAGE_PRESETS.map((img) => (
              <option key={img.url} value={img.url}>
                {img.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-campus px-6 py-2.5 text-sm font-semibold text-white hover:bg-campus-dark transition-colors"
          >
            Save changes
          </button>
          <Link
            href="/vendor/products"
            className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 text-center"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
