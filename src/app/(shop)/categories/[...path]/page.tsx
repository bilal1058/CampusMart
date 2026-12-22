import { db } from "@/lib/db";

export const revalidate = 60; // ISR

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = await params;
  const categoryPath = path.join("/");
  const category = await db.category.findFirst({ where: { path: categoryPath } });

  if (!category) {
    return (
      <section className="py-12 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">Category not found</h1>
          <p className="text-muted-foreground">The requested category does not exist.</p>
        </div>
      </section>
    );
  }

  const products = await db.product.findMany({
    where: { categoryId: category.id, status: "PUBLISHED" },
    include: { vendor: { select: { name: true } }, images: { take: 1 } },
    take: 20,
  });

  return (
    <section className="py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{category.name}</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="block"
            >
              <div className="rounded-xl border border-border p-4 flex flex-col h-full">
                <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                  {p.images.length > 0 ? (
                    <img src={p.images[0].url} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-muted-foreground text-xs">No image</span>
                  )}
                </div>
                <h3 className="font-semibold line-clamp-1">{p.title}</h3>
                <p className="text-xs text-muted-foreground">{p.vendor.name}</p>
                <p className="text-campus font-bold mt-1">Rs. {(p.priceCents / 100).toFixed(2)}</p>
              </div>
            </Link>
          ))}
          {products.length === 0 && <p className="text-muted-foreground mt-8">No products in this category.</p>}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
