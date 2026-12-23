import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { capitalize } from "@/lib/format";
import { ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const categoryPath = path.join("/");
  const category = await db.category.findFirst({
    where: { path: categoryPath },
    include: { children: true, parent: true },
  });

  if (!category) {
    return (
      <section className="py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">Category not found</h1>
        <p className="text-muted-foreground mb-6">The requested category does not exist.</p>
        <Link
          href="/categories"
          className="inline-flex rounded-xl bg-campus px-5 py-2.5 text-sm font-medium text-white hover:bg-campus-dark"
        >
          Browse all categories
        </Link>
      </section>
    );
  }

  const categoryIds = [category.id, ...category.children.map((c) => c.id)];

  const products = await db.product.findMany({
    where: { categoryId: { in: categoryIds }, status: "PUBLISHED" },
    include: {
      vendor: { select: { name: true } },
      category: { select: { name: true } },
      images: { take: 1, orderBy: { position: "asc" } },
    },
    take: 40,
  });

  return (
    <section className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/categories" className="hover:text-campus">Categories</Link>
        {category.parent && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/categories/${category.parent.path}`} className="hover:text-campus">
              {capitalize(category.parent.name)}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-900">{capitalize(category.name)}</span>
      </nav>

      <div>
        <h1 className="text-3xl font-bold text-slate-900">{capitalize(category.name)}</h1>
        <p className="text-sm text-muted-foreground mt-1">{products.length} products shown</p>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={{
                id: p.id,
                title: p.title,
                priceCents: p.priceCents,
                stock: p.stock,
                vendorName: p.vendor.name,
                categoryName: p.category?.name,
                imageUrl: p.images[0]?.url,
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-muted-foreground mb-4">No products listed in this category yet.</p>
          <Link href="/products" className="text-sm font-semibold text-campus hover:underline">
            Explore full catalogue
          </Link>
        </div>
      )}
    </section>
  );
}
